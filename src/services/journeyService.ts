import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, isFirestoreQuotaError, OperationType } from './firebase';
import {
  JourneyAcademicYear,
  JourneyAdminSummaryStats,
  JourneyActivityType,
  JourneyEmbeddedQuestion,
  JourneyLesson,
  JourneyMistakeRecord,
  JourneyPart,
  JourneySubject,
  StudentJourneyLessonProgress,
  StudentJourneyStats,
} from '../types/journey';
import { JOURNEY_DEFAULT_YEARS } from '../features/journey/journeyStrings';
import {
  buildSafeJourneyId,
  computePrerequisiteLinks,
  computeUpdatedStreak,
  createEmptyStudentJourneyStats,
  evaluateEarnedAchievements,
  getUtcDateKey,
} from '../features/journey/journeyEngine';
import { buildMistakeRecordId } from '../features/journey/journeyActivityEngine';

export const JOURNEY_COLLECTIONS = {
  years: 'journey_years',
  subjects: 'journey_subjects',
  parts: 'journey_parts',
  lessons: 'journey_lessons',
  users: 'users',
  progressSub: 'journey_progress',
  statsSub: 'journey_stats',
  mistakesSub: 'journey_mistakes',
} as const;

const GUEST_STORAGE_KEY = 'daleelak_journey_guest_v1';
const GUEST_MISTAKES_KEY = 'daleelak_journey_mistakes_v1_guest';

function readGuestMistakes(): JourneyMistakeRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_MISTAKES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JourneyMistakeRecord[]) : [];
  } catch {
    return [];
  }
}

function writeGuestMistakes(records: JourneyMistakeRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_MISTAKES_KEY, JSON.stringify(records.slice(0, 120)));
  } catch {
    // ignore storage quota errors
  }
}

interface GuestJourneyStore {
  progressByLessonId: Record<string, StudentJourneyLessonProgress>;
  stats: StudentJourneyStats;
}

function readGuestStore(): GuestJourneyStore {
  if (typeof window === 'undefined') {
    return { progressByLessonId: {}, stats: createEmptyStudentJourneyStats('guest') };
  }
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return { progressByLessonId: {}, stats: createEmptyStudentJourneyStats('guest') };
    const parsed = JSON.parse(raw) as Partial<GuestJourneyStore>;
    return {
      progressByLessonId:
        parsed.progressByLessonId && typeof parsed.progressByLessonId === 'object'
          ? parsed.progressByLessonId
          : {},
      stats:
        parsed.stats && typeof parsed.stats === 'object'
          ? { ...createEmptyStudentJourneyStats('guest'), ...parsed.stats }
          : createEmptyStudentJourneyStats('guest'),
    };
  } catch {
    return { progressByLessonId: {}, stats: createEmptyStudentJourneyStats('guest') };
  }
}

function writeGuestStore(store: GuestJourneyStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

/**
 * Normalizes Firestore error messages into clear Arabic strings for Journey UI.
 */
export function mapJourneyErrorAr(err: unknown, fallback = 'تعذر إتمام العملية الآن.'): string {
  if (isFirestoreQuotaError(err)) {
    return 'تم الوصول للحد اليومي المجاني لقاعدة البيانات مؤقتاً. يرجى المحاولة لاحقاً.';
  }
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('insufficient permissions')) {
    return 'تم رفض العملية من قواعد أمان قاعدة البيانات. تأكد من صلاحية الحساب أو من إكمال الدرس السابق المطلوب.';
  }
  if (lower.includes('unavailable') || lower.includes('offline') || lower.includes('network')) {
    return 'الاتصال بالإنترنت غير مستقر حالياً. يرجى المحاولة مرة أخرى.';
  }
  return fallback;
}

export class JourneyService {
  // Lightweight in-memory session cache to minimize Firestore reads
  private static yearsCache: { published?: JourneyAcademicYear[]; all?: JourneyAcademicYear[] } = {};
  private static subjectsCache = new Map<string, JourneySubject[]>();
  private static partsCache = new Map<string, JourneyPart[]>();
  private static lessonsCache = new Map<string, JourneyLesson[]>();

  static clearCaches(): void {
    this.yearsCache = {};
    this.subjectsCache.clear();
    this.partsCache.clear();
    this.lessonsCache.clear();
  }

  // ==================== PUBLIC READS ====================

  static async fetchAcademicYears(options?: {
    includeDrafts?: boolean;
    forceRefresh?: boolean;
  }): Promise<JourneyAcademicYear[]> {
    const includeDrafts = Boolean(options?.includeDrafts);
    const cacheKey = includeDrafts ? 'all' : 'published';
    if (!options?.forceRefresh && this.yearsCache[cacheKey]) {
      return this.yearsCache[cacheKey]!;
    }

    try {
      const colRef = collection(db, JOURNEY_COLLECTIONS.years);
      const q = includeDrafts
        ? query(colRef, limit(20))
        : query(colRef, where('status', '==', 'published'), limit(20));
      const snap = await getDocs(q);
      const items = snap.docs
        .map((d) => ({ ...(d.data() as JourneyAcademicYear), id: d.id }))
        .sort((a, b) => a.order - b.order || a.yearNumber - b.yearNumber);
      this.yearsCache[cacheKey] = items;
      return items;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, JOURNEY_COLLECTIONS.years);
      throw err;
    }
  }

  static async fetchSubjectsByYear(
    yearId: string,
    options?: { includeDrafts?: boolean; forceRefresh?: boolean }
  ): Promise<JourneySubject[]> {
    const includeDrafts = Boolean(options?.includeDrafts);
    const key = `${yearId}::${includeDrafts ? 'all' : 'pub'}`;
    if (!options?.forceRefresh && this.subjectsCache.has(key)) {
      return this.subjectsCache.get(key)!;
    }

    try {
      const colRef = collection(db, JOURNEY_COLLECTIONS.subjects);
      const q = includeDrafts
        ? query(colRef, where('yearId', '==', yearId), limit(100))
        : query(
            colRef,
            where('yearId', '==', yearId),
            where('status', '==', 'published'),
            limit(100)
          );
      const snap = await getDocs(q);
      const items = snap.docs
        .map((d) => ({ ...(d.data() as JourneySubject), id: d.id }))
        .sort((a, b) => a.order - b.order || a.nameAr.localeCompare(b.nameAr));
      this.subjectsCache.set(key, items);
      return items;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, JOURNEY_COLLECTIONS.subjects);
      throw err;
    }
  }

  static async fetchAllSubjectsAdmin(forceRefresh = true): Promise<JourneySubject[]> {
    const key = '__all_admin__';
    if (!forceRefresh && this.subjectsCache.has(key)) return this.subjectsCache.get(key)!;
    try {
      const snap = await getDocs(query(collection(db, JOURNEY_COLLECTIONS.subjects), limit(250)));
      const items = snap.docs
        .map((d) => ({ ...(d.data() as JourneySubject), id: d.id }))
        .sort((a, b) => a.yearId.localeCompare(b.yearId) || a.order - b.order);
      this.subjectsCache.set(key, items);
      return items;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, JOURNEY_COLLECTIONS.subjects);
      throw err;
    }
  }

  static async fetchPartsBySubject(
    subjectId: string,
    options?: { includeDrafts?: boolean; forceRefresh?: boolean }
  ): Promise<JourneyPart[]> {
    const includeDrafts = Boolean(options?.includeDrafts);
    const key = `${subjectId}::${includeDrafts ? 'all' : 'pub'}`;
    if (!options?.forceRefresh && this.partsCache.has(key)) {
      return this.partsCache.get(key)!;
    }

    try {
      const colRef = collection(db, JOURNEY_COLLECTIONS.parts);
      const q = includeDrafts
        ? query(colRef, where('subjectId', '==', subjectId), limit(100))
        : query(
            colRef,
            where('subjectId', '==', subjectId),
            where('status', '==', 'published'),
            limit(100)
          );
      const snap = await getDocs(q);
      const items = snap.docs
        .map((d) => ({ ...(d.data() as JourneyPart), id: d.id }))
        .sort((a, b) => a.order - b.order || a.titleAr.localeCompare(b.titleAr));
      this.partsCache.set(key, items);
      return items;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, JOURNEY_COLLECTIONS.parts);
      throw err;
    }
  }

  static async fetchLessonsBySubject(
    subjectId: string,
    options?: { includeDrafts?: boolean; forceRefresh?: boolean }
  ): Promise<JourneyLesson[]> {
    const includeDrafts = Boolean(options?.includeDrafts);
    const key = `${subjectId}::${includeDrafts ? 'all' : 'pub'}`;
    if (!options?.forceRefresh && this.lessonsCache.has(key)) {
      return this.lessonsCache.get(key)!;
    }

    try {
      const colRef = collection(db, JOURNEY_COLLECTIONS.lessons);
      const q = includeDrafts
        ? query(colRef, where('subjectId', '==', subjectId), limit(250))
        : query(
            colRef,
            where('subjectId', '==', subjectId),
            where('status', '==', 'published'),
            limit(250)
          );
      const snap = await getDocs(q);
      const items = snap.docs
        .map((d) => ({ ...(d.data() as JourneyLesson), id: d.id }))
        .sort((a, b) => {
          if (a.partId !== b.partId) return a.partId.localeCompare(b.partId);
          if (a.isFinalChallenge !== b.isFinalChallenge) return a.isFinalChallenge ? 1 : -1;
          return a.order - b.order;
        });
      this.lessonsCache.set(key, items);
      return items;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, JOURNEY_COLLECTIONS.lessons);
      throw err;
    }
  }

  static async fetchSubjectBundle(
    subjectId: string,
    options?: { includeDrafts?: boolean; forceRefresh?: boolean }
  ): Promise<{ parts: JourneyPart[]; lessons: JourneyLesson[] }> {
    const [parts, lessons] = await Promise.all([
      this.fetchPartsBySubject(subjectId, options),
      this.fetchLessonsBySubject(subjectId, options),
    ]);
    return { parts, lessons };
  }

  // ==================== STUDENT PROGRESS (AUTH + GUEST) ====================

  static async loadStudentState(userId: string | null): Promise<{
    stats: StudentJourneyStats;
    progressByLessonId: Record<string, StudentJourneyLessonProgress>;
    isGuest: boolean;
  }> {
    if (!userId) {
      const store = readGuestStore();
      return {
        stats: store.stats,
        progressByLessonId: store.progressByLessonId,
        isGuest: true,
      };
    }

    try {
      const statsRef = doc(db, JOURNEY_COLLECTIONS.users, userId, JOURNEY_COLLECTIONS.statsSub, 'summary');
      const progressCol = collection(db, JOURNEY_COLLECTIONS.users, userId, JOURNEY_COLLECTIONS.progressSub);

      const [statsSnap, progSnap] = await Promise.all([
        getDoc(statsRef),
        getDocs(query(progressCol, limit(500))),
      ]);

      const stats = statsSnap.exists()
        ? { ...createEmptyStudentJourneyStats(userId), ...(statsSnap.data() as StudentJourneyStats) }
        : createEmptyStudentJourneyStats(userId);

      const progressByLessonId: Record<string, StudentJourneyLessonProgress> = {};
      progSnap.forEach((d) => {
        const p = d.data() as StudentJourneyLessonProgress;
        progressByLessonId[d.id] = { ...p, lessonId: d.id };
      });

      return { stats, progressByLessonId, isGuest: false };
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `${JOURNEY_COLLECTIONS.users}/${userId}/${JOURNEY_COLLECTIONS.statsSub}/summary`);
      throw err;
    }
  }

  /**
   * Auto-saves in-progress lesson resume state without awarding XP.
   */
  static async saveLessonDraftProgress(params: {
    userId: string | null;
    lesson: JourneyLesson;
    currentActivityIndex: number;
    completedActivityIds: string[];
    existingProgress?: StudentJourneyLessonProgress;
  }): Promise<StudentJourneyLessonProgress> {
    const now = new Date().toISOString();
    const { userId, lesson, currentActivityIndex, completedActivityIds, existingProgress } = params;

    // Never downgrade a completed lesson back to in_progress
    if (existingProgress?.status === 'completed') {
      return existingProgress;
    }

    const record: StudentJourneyLessonProgress = {
      lessonId: lesson.id,
      subjectId: lesson.subjectId,
      partId: lesson.partId,
      yearId: lesson.yearId,
      userId: userId || 'guest',
      status: 'in_progress',
      currentActivityIndex: Math.max(0, currentActivityIndex),
      completedActivityIds: Array.from(new Set(completedActivityIds)).slice(0, 100),
      earnedXp: 0,
      startedAt: existingProgress?.startedAt || now,
      updatedAt: now,
      lessonTitleAr: lesson.titleAr,
      isFinalChallenge: Boolean(lesson.isFinalChallenge),
    };

    if (!userId) {
      const store = readGuestStore();
      store.progressByLessonId[lesson.id] = record;
      store.stats = {
        ...store.stats,
        lastLessonId: lesson.id,
        lastSubjectId: lesson.subjectId,
        lastPartId: lesson.partId,
        lastYearId: lesson.yearId,
        updatedAt: now,
      };
      writeGuestStore(store);
      return record;
    }

    try {
      const ref = doc(db, JOURNEY_COLLECTIONS.users, userId, JOURNEY_COLLECTIONS.progressSub, lesson.id);
      await setDoc(ref, stripUndefined(record as unknown as Record<string, unknown>));
      return record;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${JOURNEY_COLLECTIONS.users}/${userId}/${JOURNEY_COLLECTIONS.progressSub}/${lesson.id}`);
      throw err;
    }
  }

  /**
   * Atomically completes a lesson, awards XP ONCE (no duplicates on refresh/re-submit),
   * checks part completion bonus, updates daily streak, and unlocks achievements.
   */
  static async completeLessonAtomically(params: {
    userId: string | null;
    lesson: JourneyLesson;
    part: JourneyPart;
    allPublishedLessonsInPart: JourneyLesson[];
    allPublishedLessonsInSubject: JourneyLesson[];
    existingStats: StudentJourneyStats;
    existingProgressByLessonId: Record<string, StudentJourneyLessonProgress>;
    scorePercent?: number;
  }): Promise<{
    stats: StudentJourneyStats;
    progress: StudentJourneyLessonProgress;
    xpAwardedNow: number;
    partBonusAwardedNow: number;
    newlyUnlockedAchievementIds: string[];
    alreadyCompleted: boolean;
  }> {
    const {
      userId,
      lesson,
      part,
      allPublishedLessonsInPart,
      allPublishedLessonsInSubject,
      existingStats,
      existingProgressByLessonId,
      scorePercent,
    } = params;

    const existingProg = existingProgressByLessonId[lesson.id];
    if (existingProg?.status === 'completed') {
      return {
        stats: existingStats,
        progress: existingProg,
        xpAwardedNow: 0,
        partBonusAwardedNow: 0,
        newlyUnlockedAchievementIds: [],
        alreadyCompleted: true,
      };
    }

    const now = new Date().toISOString();
    const todayKey = getUtcDateKey();
    const xpAwardedNow = Math.max(0, Math.min(500, Math.round(lesson.xpReward || 0)));

    const progress: StudentJourneyLessonProgress = {
      lessonId: lesson.id,
      subjectId: lesson.subjectId,
      partId: lesson.partId,
      yearId: lesson.yearId,
      userId: userId || 'guest',
      status: 'completed',
      currentActivityIndex: Math.max(0, lesson.activities.length - 1),
      completedActivityIds: lesson.activities.map((a) => a.id).slice(0, 100),
      earnedXp: xpAwardedNow,
      scorePercent: typeof scorePercent === 'number' ? Math.max(0, Math.min(100, Math.round(scorePercent))) : undefined,
      startedAt: existingProg?.startedAt || now,
      updatedAt: now,
      completedAt: now,
      lessonTitleAr: lesson.titleAr,
      isFinalChallenge: Boolean(lesson.isFinalChallenge),
    };

    const nextCompletedLessonIds = Array.from(
      new Set([...(existingStats.completedLessonIds || []), lesson.id])
    );

    const isPartNowComplete =
      allPublishedLessonsInPart.length > 0 &&
      allPublishedLessonsInPart.every((l) => nextCompletedLessonIds.includes(l.id));
    const wasPartAlreadyComplete = (existingStats.completedPartIds || []).includes(part.id);
    const partBonusAwardedNow =
      isPartNowComplete && !wasPartAlreadyComplete
        ? Math.max(0, Math.min(500, Math.round(part.xpBonus || 0)))
        : 0;

    const nextCompletedPartIds =
      isPartNowComplete && !wasPartAlreadyComplete
        ? [...(existingStats.completedPartIds || []), part.id]
        : existingStats.completedPartIds || [];

    const hasMasteredSubject =
      allPublishedLessonsInSubject.length > 0 &&
      allPublishedLessonsInSubject.every((l) => nextCompletedLessonIds.includes(l.id));

    const streak = computeUpdatedStreak(
      existingStats.currentStreak,
      existingStats.longestStreak,
      existingStats.lastActivityDate,
      todayKey
    );

    const totalXpGain = xpAwardedNow + partBonusAwardedNow;
    const nextSubjectXp: Record<string, number> = { ...(existingStats.subjectXp || {}) };
    nextSubjectXp[lesson.subjectId] = (nextSubjectXp[lesson.subjectId] || 0) + totalXpGain;

    const preStats: StudentJourneyStats = {
      userId: userId || 'guest',
      totalXp: Math.max(0, (existingStats.totalXp || 0) + totalXpGain),
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastActivityDate: streak.lastActivityDate,
      lessonsCompletedCount: nextCompletedLessonIds.length,
      partsCompletedCount: nextCompletedPartIds.length,
      completedLessonIds: nextCompletedLessonIds.slice(-1000),
      completedPartIds: nextCompletedPartIds.slice(-300),
      earnedAchievementIds: existingStats.earnedAchievementIds || [],
      subjectXp: nextSubjectXp,
      lastLessonId: lesson.id,
      lastSubjectId: lesson.subjectId,
      lastPartId: lesson.partId,
      lastYearId: lesson.yearId,
      updatedAt: now,
    };

    const nextAchievements = evaluateEarnedAchievements(preStats, hasMasteredSubject);
    const prevAchSet = new Set(existingStats.earnedAchievementIds || []);
    const newlyUnlockedAchievementIds = nextAchievements.filter((id) => !prevAchSet.has(id));
    const nextStats: StudentJourneyStats = {
      ...preStats,
      earnedAchievementIds: nextAchievements,
    };

    if (!userId) {
      const store = readGuestStore();
      store.progressByLessonId[lesson.id] = progress;
      store.stats = nextStats;
      writeGuestStore(store);
      return {
        stats: nextStats,
        progress,
        xpAwardedNow,
        partBonusAwardedNow,
        newlyUnlockedAchievementIds,
        alreadyCompleted: false,
      };
    }

    try {
      const batch = writeBatch(db);
      const progRef = doc(db, JOURNEY_COLLECTIONS.users, userId, JOURNEY_COLLECTIONS.progressSub, lesson.id);
      const statsRef = doc(db, JOURNEY_COLLECTIONS.users, userId, JOURNEY_COLLECTIONS.statsSub, 'summary');
      batch.set(progRef, stripUndefined(progress as unknown as Record<string, unknown>));
      batch.set(statsRef, stripUndefined(nextStats as unknown as Record<string, unknown>));
      await batch.commit();

      return {
        stats: nextStats,
        progress,
        xpAwardedNow,
        partBonusAwardedNow,
        newlyUnlockedAchievementIds,
        alreadyCompleted: false,
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${JOURNEY_COLLECTIONS.users}/${userId}/${JOURNEY_COLLECTIONS.progressSub}/${lesson.id}`);
      throw err;
    }
  }

  // ==================== ADMIN CRUD (VERIFIED ADMIN ONLY) ====================

  /**
   * Explicit one-click creation of the 6 academic years (draft by default or published as structure).
   * Does NOT invent or publish any medical course content.
   */
  static async initializeSixAcademicYears(status: 'draft' | 'published' = 'published'): Promise<JourneyAcademicYear[]> {
    const now = new Date().toISOString();
    try {
      const batch = writeBatch(db);
      const existing = await this.fetchAcademicYears({ includeDrafts: true, forceRefresh: true });
      const existingIds = new Set(existing.map((y) => y.id));

      for (const y of JOURNEY_DEFAULT_YEARS) {
        if (existingIds.has(y.id)) continue;
        const payload: JourneyAcademicYear = {
          id: y.id,
          yearNumber: y.yearNumber,
          nameAr: y.nameAr,
          nameEn: y.nameEn,
          description: y.description,
          order: y.order,
          status,
          createdAt: now,
          updatedAt: now,
        };
        batch.set(doc(db, JOURNEY_COLLECTIONS.years, y.id), payload);
      }
      await batch.commit();
      this.clearCaches();
      return await this.fetchAcademicYears({ includeDrafts: true, forceRefresh: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, JOURNEY_COLLECTIONS.years);
      throw err;
    }
  }

  static async saveAcademicYear(year: Partial<JourneyAcademicYear> & { nameAr: string; nameEn: string; yearNumber: number }): Promise<JourneyAcademicYear> {
    const now = new Date().toISOString();
    const id = year.id || `year-${Math.max(1, Math.min(6, Math.round(year.yearNumber)))}`;
    const payload: JourneyAcademicYear = {
      id,
      yearNumber: Math.max(1, Math.min(6, Math.round(year.yearNumber))),
      nameAr: year.nameAr.trim(),
      nameEn: year.nameEn.trim(),
      description: (year.description || '').trim(),
      order: typeof year.order === 'number' ? year.order : year.yearNumber,
      status: year.status === 'published' ? 'published' : 'draft',
      createdAt: year.createdAt || now,
      updatedAt: now,
    };
    try {
      await setDoc(doc(db, JOURNEY_COLLECTIONS.years, id), payload);
      this.clearCaches();
      return payload;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${JOURNEY_COLLECTIONS.years}/${id}`);
      throw err;
    }
  }

  static async saveSubject(
    input: Partial<JourneySubject> & { yearId: string; nameAr: string; nameEn: string }
  ): Promise<JourneySubject> {
    const now = new Date().toISOString();
    const id = input.id || buildSafeJourneyId('subj', input.nameEn || input.nameAr);
    const payload: JourneySubject = {
      id,
      yearId: input.yearId,
      nameAr: input.nameAr.trim(),
      nameEn: input.nameEn.trim(),
      description: (input.description || '').trim(),
      coverImage: (input.coverImage || '').trim(),
      icon: (input.icon || 'book').trim(),
      order: typeof input.order === 'number' ? input.order : 1,
      status: input.status === 'published' ? 'published' : 'draft',
      partsCount: typeof input.partsCount === 'number' ? input.partsCount : 0,
      lessonsCount: typeof input.lessonsCount === 'number' ? input.lessonsCount : 0,
      createdAt: input.createdAt || now,
      updatedAt: now,
    };
    try {
      await setDoc(doc(db, JOURNEY_COLLECTIONS.subjects, id), payload);
      this.clearCaches();
      return payload;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${JOURNEY_COLLECTIONS.subjects}/${id}`);
      throw err;
    }
  }

  static async deleteSubject(subjectId: string): Promise<void> {
    try {
      const { parts, lessons } = await this.fetchSubjectBundle(subjectId, {
        includeDrafts: true,
        forceRefresh: true,
      });
      const batch = writeBatch(db);
      for (const l of lessons) {
        batch.delete(doc(db, JOURNEY_COLLECTIONS.lessons, l.id));
      }
      for (const p of parts) {
        batch.delete(doc(db, JOURNEY_COLLECTIONS.parts, p.id));
      }
      batch.delete(doc(db, JOURNEY_COLLECTIONS.subjects, subjectId));
      await batch.commit();
      this.clearCaches();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${JOURNEY_COLLECTIONS.subjects}/${subjectId}`);
      throw err;
    }
  }

  static async savePart(
    input: Partial<JourneyPart> & { yearId: string; subjectId: string; titleAr: string }
  ): Promise<JourneyPart> {
    const now = new Date().toISOString();
    const id = input.id || buildSafeJourneyId('part', input.titleEn || input.titleAr);
    const payload: JourneyPart = {
      id,
      yearId: input.yearId,
      subjectId: input.subjectId,
      titleAr: input.titleAr.trim(),
      titleEn: (input.titleEn || '').trim(),
      description: (input.description || '').trim(),
      coverImage: (input.coverImage || '').trim(),
      order: typeof input.order === 'number' ? input.order : 1,
      status: input.status === 'published' ? 'published' : 'draft',
      xpBonus: Math.max(0, Math.min(500, Math.round(input.xpBonus ?? 30))),
      requirePreviousPart: input.requirePreviousPart !== false,
      createdAt: input.createdAt || now,
      updatedAt: now,
    };
    try {
      await setDoc(doc(db, JOURNEY_COLLECTIONS.parts, id), payload);
      await this.syncSubjectCountsAndPrerequisites(input.subjectId);
      this.clearCaches();
      return payload;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${JOURNEY_COLLECTIONS.parts}/${id}`);
      throw err;
    }
  }

  static async deletePart(subjectId: string, partId: string): Promise<void> {
    try {
      const lessons = await this.fetchLessonsBySubject(subjectId, {
        includeDrafts: true,
        forceRefresh: true,
      });
      const batch = writeBatch(db);
      for (const l of lessons) {
        if (l.partId === partId) {
          batch.delete(doc(db, JOURNEY_COLLECTIONS.lessons, l.id));
        }
      }
      batch.delete(doc(db, JOURNEY_COLLECTIONS.parts, partId));
      await batch.commit();
      await this.syncSubjectCountsAndPrerequisites(subjectId);
      this.clearCaches();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${JOURNEY_COLLECTIONS.parts}/${partId}`);
      throw err;
    }
  }

  static async saveLesson(
    input: Partial<JourneyLesson> & {
      yearId: string;
      subjectId: string;
      partId: string;
      titleAr: string;
    }
  ): Promise<JourneyLesson> {
    const now = new Date().toISOString();
    const id = input.id || buildSafeJourneyId('lesson', input.titleEn || input.titleAr);
    const payload: JourneyLesson = {
      id,
      yearId: input.yearId,
      subjectId: input.subjectId,
      partId: input.partId,
      titleAr: input.titleAr.trim(),
      titleEn: (input.titleEn || '').trim(),
      summary: (input.summary || '').trim(),
      order: typeof input.order === 'number' ? input.order : 1,
      isFinalChallenge: Boolean(input.isFinalChallenge),
      status: input.status === 'published' ? 'published' : 'draft',
      xpReward: Math.max(0, Math.min(500, Math.round(input.xpReward ?? 20))),
      estimatedMinutes: Math.max(1, Math.min(180, Math.round(input.estimatedMinutes ?? 5))),
      requirePreviousLesson: input.requirePreviousLesson !== false,
      previousLessonId: input.previousLessonId || '',
      previousPartFinalLessonId: input.previousPartFinalLessonId || '',
      activities: (input.activities || []).map((a, idx) => ({ ...a, order: idx + 1 })),
      references: (input.references || []).map((r) => r.trim()).filter(Boolean).slice(0, 30),
      isDemo: Boolean(input.isDemo),
      createdAt: input.createdAt || now,
      updatedAt: now,
    };
    try {
      await setDoc(doc(db, JOURNEY_COLLECTIONS.lessons, id), payload);
      await this.syncSubjectCountsAndPrerequisites(input.subjectId);
      this.clearCaches();
      return payload;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${JOURNEY_COLLECTIONS.lessons}/${id}`);
      throw err;
    }
  }

  static async deleteLesson(subjectId: string, lessonId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, JOURNEY_COLLECTIONS.lessons, lessonId));
      await this.syncSubjectCountsAndPrerequisites(subjectId);
      this.clearCaches();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${JOURNEY_COLLECTIONS.lessons}/${lessonId}`);
      throw err;
    }
  }

  /**
   * Keeps subject cached counters (`partsCount`, `lessonsCount`) and sequential prerequisite IDs
   * (`previousLessonId`, `previousPartFinalLessonId`) synchronized in Firestore so rules enforce ordering.
   */
  static async syncSubjectCountsAndPrerequisites(subjectId: string): Promise<void> {
    const { parts, lessons } = await this.fetchSubjectBundle(subjectId, {
      includeDrafts: true,
      forceRefresh: true,
    });
    const pubPartsCount = parts.filter((p) => p.status === 'published').length;
    const pubLessonsCount = lessons.filter((l) => l.status === 'published').length;
    const prereqMap = computePrerequisiteLinks(parts, lessons, subjectId);

    const now = new Date().toISOString();
    const batch = writeBatch(db);
    const subjRef = doc(db, JOURNEY_COLLECTIONS.subjects, subjectId);
    batch.update(subjRef, {
      partsCount: pubPartsCount,
      lessonsCount: pubLessonsCount,
      updatedAt: now,
    });

    for (const l of lessons) {
      const link = prereqMap.get(l.id) || { previousLessonId: '', previousPartFinalLessonId: '' };
      if (
        (l.previousLessonId || '') !== link.previousLessonId ||
        (l.previousPartFinalLessonId || '') !== link.previousPartFinalLessonId
      ) {
        batch.update(doc(db, JOURNEY_COLLECTIONS.lessons, l.id), {
          previousLessonId: link.previousLessonId,
          previousPartFinalLessonId: link.previousPartFinalLessonId,
          updatedAt: now,
        });
      }
    }
    await batch.commit();
  }

  static async reorderSubjects(orderedSubjects: JourneySubject[]): Promise<void> {
    const now = new Date().toISOString();
    try {
      const batch = writeBatch(db);
      orderedSubjects.forEach((subj, idx) => {
        batch.update(doc(db, JOURNEY_COLLECTIONS.subjects, subj.id), {
          order: idx + 1,
          updatedAt: now,
        });
      });
      await batch.commit();
      this.clearCaches();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, JOURNEY_COLLECTIONS.subjects);
      throw err;
    }
  }

  static async reorderParts(subjectId: string, orderedParts: JourneyPart[]): Promise<void> {
    const now = new Date().toISOString();
    try {
      const batch = writeBatch(db);
      orderedParts.forEach((p, idx) => {
        batch.update(doc(db, JOURNEY_COLLECTIONS.parts, p.id), {
          order: idx + 1,
          updatedAt: now,
        });
      });
      await batch.commit();
      await this.syncSubjectCountsAndPrerequisites(subjectId);
      this.clearCaches();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, JOURNEY_COLLECTIONS.parts);
      throw err;
    }
  }

  static async reorderLessons(subjectId: string, orderedLessons: JourneyLesson[]): Promise<void> {
    const now = new Date().toISOString();
    try {
      const batch = writeBatch(db);
      orderedLessons.forEach((l, idx) => {
        batch.update(doc(db, JOURNEY_COLLECTIONS.lessons, l.id), {
          order: idx + 1,
          updatedAt: now,
        });
      });
      await batch.commit();
      await this.syncSubjectCountsAndPrerequisites(subjectId);
      this.clearCaches();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, JOURNEY_COLLECTIONS.lessons);
      throw err;
    }
  }

  static async fetchAdminSummaryStats(): Promise<JourneyAdminSummaryStats> {
    try {
      const [yearsSnap, subjectsSnap, partsSnap, lessonsSnap] = await Promise.all([
        getDocs(query(collection(db, JOURNEY_COLLECTIONS.years), limit(20))),
        getDocs(query(collection(db, JOURNEY_COLLECTIONS.subjects), limit(250))),
        getDocs(query(collection(db, JOURNEY_COLLECTIONS.parts), limit(500))),
        getDocs(query(collection(db, JOURNEY_COLLECTIONS.lessons), limit(500))),
      ]);

      const subjects = subjectsSnap.docs.map((d) => d.data() as JourneySubject);
      const lessons = lessonsSnap.docs.map((d) => d.data() as JourneyLesson);

      return {
        yearsCount: yearsSnap.size,
        subjectsCount: subjectsSnap.size,
        publishedSubjectsCount: subjects.filter((s) => s.status === 'published').length,
        partsCount: partsSnap.size,
        lessonsCount: lessonsSnap.size,
        publishedLessonsCount: lessons.filter((l) => l.status === 'published').length,
        trackedStudentsCount: 0,
        totalCompletionsAcrossStudents: 0,
        totalXpAcrossStudents: 0,
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, JOURNEY_COLLECTIONS.subjects);
      throw err;
    }
  }

  // ==================== STUDENT MISTAKES PERSISTENCE ====================

  /**
   * Loads a student's own mistakes (strictly isolated to userId or guest localStorage).
   * Bounded to max 100 docs to protect Firestore quota.
   */
  static async loadStudentMistakes(
    userId: string | null,
    filter?: { subjectId?: string; partId?: string; lessonId?: string; unresolvedOnly?: boolean }
  ): Promise<JourneyMistakeRecord[]> {
    let records: JourneyMistakeRecord[] = [];
    if (!userId) {
      records = readGuestMistakes();
    } else {
      try {
        const colRef = collection(
          db,
          JOURNEY_COLLECTIONS.users,
          userId,
          JOURNEY_COLLECTIONS.mistakesSub
        );
        const q = query(colRef, where('userId', '==', userId), limit(100));
        const snap = await getDocs(q);
        records = snap.docs.map((d) => d.data() as JourneyMistakeRecord);
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.LIST,
          `${JOURNEY_COLLECTIONS.users}/${userId}/${JOURNEY_COLLECTIONS.mistakesSub}`
        );
        return [];
      }
    }

    return records
      .filter((r) => {
        if (filter?.unresolvedOnly && r.resolved) return false;
        if (filter?.lessonId && r.lessonId !== filter.lessonId) return false;
        if (filter?.partId && r.partId !== filter.partId) return false;
        if (filter?.subjectId && r.subjectId !== filter.subjectId) return false;
        return true;
      })
      .sort((a, b) => (b.lastWrongAt || '').localeCompare(a.lastWrongAt || ''));
  }

  /**
   * Records or increments a wrong-answer mistake for the current student.
   */
  static async recordStudentMistake(params: {
    userId: string | null;
    lessonId: string;
    partId: string;
    subjectId: string;
    activityId: string;
    activityType: JourneyActivityType;
    question: JourneyEmbeddedQuestion;
  }): Promise<void> {
    const id = buildMistakeRecordId(params.lessonId, params.activityId, params.question.id);
    const now = new Date().toISOString();
    const safeSnapshot: JourneyEmbeddedQuestion = {
      id: params.question.id,
      kind: params.question.kind,
      prompt: (params.question.prompt || '').slice(0, 1900),
      explanation: (params.question.explanation || '').slice(0, 2900),
      ...(params.question.imageUrl ? { imageUrl: params.question.imageUrl } : {}),
      ...(params.question.imageCaption ? { imageCaption: params.question.imageCaption } : {}),
      ...(params.question.medicalTermEn ? { medicalTermEn: params.question.medicalTermEn } : {}),
      ...(params.question.topicTag ? { topicTag: params.question.topicTag.slice(0, 180) } : {}),
      ...(params.question.sourceLessonId ? { sourceLessonId: params.question.sourceLessonId } : {}),
      ...(params.question.sourceLessonTitle ? { sourceLessonTitle: params.question.sourceLessonTitle } : {}),
      ...(params.question.options ? { options: params.question.options } : {}),
      ...(typeof params.question.correctIndex === 'number'
        ? { correctIndex: params.question.correctIndex }
        : {}),
      ...(typeof params.question.correctBoolean === 'boolean'
        ? { correctBoolean: params.question.correctBoolean }
        : {}),
      ...(params.question.promptTemplate ? { promptTemplate: params.question.promptTemplate } : {}),
      ...(params.question.blanks ? { blanks: params.question.blanks } : {}),
      ...(params.question.inputMode ? { inputMode: params.question.inputMode } : {}),
      ...(params.question.wordBank ? { wordBank: params.question.wordBank } : {}),
    };

    if (!params.userId) {
      const list = readGuestMistakes();
      const idx = list.findIndex((r) => r.id === id);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          questionSnapshot: safeSnapshot,
          topicTag: safeSnapshot.topicTag || list[idx].topicTag,
          wrongCount: Math.min(1000, (list[idx].wrongCount || 1) + 1),
          resolved: false,
          lastWrongAt: now,
          resolvedAt: '',
        };
      } else {
        list.unshift({
          id,
          userId: 'guest',
          lessonId: params.lessonId,
          partId: params.partId,
          subjectId: params.subjectId,
          activityId: params.activityId,
          activityType: params.activityType,
          topicTag: safeSnapshot.topicTag || '',
          questionSnapshot: safeSnapshot,
          wrongCount: 1,
          resolved: false,
          lastWrongAt: now,
        });
      }
      writeGuestMistakes(list);
      return;
    }

    try {
      const docRef = doc(
        db,
        JOURNEY_COLLECTIONS.users,
        params.userId,
        JOURNEY_COLLECTIONS.mistakesSub,
        id
      );
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const prev = existingSnap.data() as JourneyMistakeRecord;
        const payload = stripUndefined({
          ...prev,
          questionSnapshot: safeSnapshot,
          topicTag: (safeSnapshot.topicTag || prev.topicTag || '').slice(0, 190),
          wrongCount: Math.min(1000, (prev.wrongCount || 1) + 1),
          resolved: false,
          lastWrongAt: now,
          resolvedAt: '',
        });
        await setDoc(docRef, payload);
      } else {
        const payload: JourneyMistakeRecord = {
          id,
          userId: params.userId,
          lessonId: params.lessonId,
          partId: params.partId,
          subjectId: params.subjectId,
          activityId: params.activityId,
          activityType: params.activityType,
          topicTag: (safeSnapshot.topicTag || '').slice(0, 190),
          questionSnapshot: safeSnapshot,
          wrongCount: 1,
          resolved: false,
          lastWrongAt: now,
        };
        await setDoc(docRef, payload);
      }
    } catch {
      // Mistake logging is non-blocking so learning never stalls
    }
  }

  /**
   * Marks a previously recorded mistake as resolved after the student answers it correctly.
   */
  static async resolveStudentMistake(userId: string | null, mistakeId: string): Promise<void> {
    const now = new Date().toISOString();
    if (!userId) {
      const list = readGuestMistakes();
      const idx = list.findIndex((r) => r.id === mistakeId);
      if (idx >= 0) {
        list[idx] = { ...list[idx], resolved: true, resolvedAt: now };
        writeGuestMistakes(list);
      }
      return;
    }

    try {
      const docRef = doc(
        db,
        JOURNEY_COLLECTIONS.users,
        userId,
        JOURNEY_COLLECTIONS.mistakesSub,
        mistakeId
      );
      const snap = await getDoc(docRef);
      if (!snap.exists()) return;
      const prev = snap.data() as JourneyMistakeRecord;
      await setDoc(docRef, {
        ...prev,
        resolved: true,
        resolvedAt: now,
      });
    } catch {
      // Non-blocking
    }
  }
}
