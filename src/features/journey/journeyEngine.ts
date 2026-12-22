import {
  JourneyLesson,
  JourneyLessonNodeView,
  JourneyPart,
  JourneyPartPathView,
  JourneySubject,
  JourneySubjectPathView,
  StudentJourneyLessonProgress,
  StudentJourneyStats,
} from '../../types/journey';
import { JOURNEY_ACHIEVEMENTS } from './journeyStrings';

/**
 * Consistent UTC date key (YYYY-MM-DD) for daily streak tracking across devices.
 */
export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Returns day difference (a - b) in whole UTC days.
 */
export function getUtcDayDifference(dateKeyA: string, dateKeyB: string): number {
  const msA = Date.parse(`${dateKeyA}T00:00:00.000Z`);
  const msB = Date.parse(`${dateKeyB}T00:00:00.000Z`);
  if (!Number.isFinite(msA) || !Number.isFinite(msB)) return 999;
  return Math.round((msA - msB) / 86_400_000);
}

/**
 * Computes the next daily streak state when a student completes an actual lesson.
 */
export function computeUpdatedStreak(
  currentStreak: number,
  longestStreak: number,
  lastActivityDate: string,
  todayKey: string = getUtcDateKey()
): { currentStreak: number; longestStreak: number; lastActivityDate: string } {
  const safeCurrent = Math.max(0, Math.floor(currentStreak || 0));
  const safeLongest = Math.max(safeCurrent, Math.floor(longestStreak || 0));

  if (!lastActivityDate) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(safeLongest, 1),
      lastActivityDate: todayKey,
    };
  }

  const diff = getUtcDayDifference(todayKey, lastActivityDate);
  if (diff <= 0) {
    // Already counted today (or minor clock skew)
    return {
      currentStreak: Math.max(1, safeCurrent),
      longestStreak: Math.max(safeLongest, Math.max(1, safeCurrent)),
      lastActivityDate: todayKey,
    };
  }
  if (diff === 1) {
    const next = safeCurrent + 1;
    return {
      currentStreak: next,
      longestStreak: Math.max(safeLongest, next),
      lastActivityDate: todayKey,
    };
  }
  // Streak broken (>1 day gap)
  return {
    currentStreak: 1,
    longestStreak: safeLongest,
    lastActivityDate: todayKey,
  };
}

/**
 * Pure Fisher-Yates shuffle returning a new array without mutating source.
 */
export function shuffleDeterministic<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Evaluates newly unlocked achievements based on real stats and subject mastery.
 */
export function evaluateEarnedAchievements(
  stats: Pick<
    StudentJourneyStats,
    | 'totalXp'
    | 'currentStreak'
    | 'longestStreak'
    | 'lessonsCompletedCount'
    | 'partsCompletedCount'
    | 'earnedAchievementIds'
  >,
  hasMasteredAnySubject: boolean
): string[] {
  const earned = new Set(stats.earnedAchievementIds || []);
  const validIds = new Set(JOURNEY_ACHIEVEMENTS.map((a) => a.id));

  if (stats.lessonsCompletedCount >= 1) earned.add('first_lesson');
  if (stats.partsCompletedCount >= 1) earned.add('first_part');
  if (stats.totalXp >= 100) earned.add('xp_100');
  if (stats.totalXp >= 500) earned.add('xp_500');
  if (Math.max(stats.currentStreak, stats.longestStreak) >= 7) earned.add('streak_7');
  if (hasMasteredAnySubject) earned.add('subject_master');

  return Array.from(earned).filter((id) => validIds.has(id));
}

/**
 * Computes the exact sequential learning path states for a subject:
 * - Only published parts & published lessons appear in the student path.
 * - First published part is unlocked. Next part unlocks when the previous part is completed
 *   (or has requirePreviousPart === false).
 * - Inside an unlocked part, the first published lesson is unlocked. Each subsequent lesson
 *   unlocks only when the preceding lesson is completed (unless requirePreviousLesson === false).
 * - A final challenge lesson unlocks only when all preceding regular lessons in that part are completed.
 * - The very first unlocked-but-incomplete lesson across the subject is highlighted as 'current'.
 */
export function buildSubjectPathView(
  subject: JourneySubject,
  allParts: readonly JourneyPart[],
  allLessons: readonly JourneyLesson[],
  progressByLessonId: Record<string, StudentJourneyLessonProgress | undefined>
): JourneySubjectPathView {
  const publishedParts = [...allParts]
    .filter((p) => p.subjectId === subject.id && p.status === 'published')
    .sort((a, b) => a.order - b.order || a.titleAr.localeCompare(b.titleAr));

  let previousPartCompleted = true;
  let assignedCurrent = false;
  let totalLessons = 0;
  let completedLessons = 0;
  let earnedXp = 0;
  let nextLesson: JourneyLesson | null = null;

  const partViews: JourneyPartPathView[] = publishedParts.map((part, partIdx) => {
    const partLessons = [...allLessons]
      .filter((l) => l.partId === part.id && l.status === 'published')
      .sort((a, b) => {
        // Regular lessons always precede final challenge lessons
        if (a.isFinalChallenge !== b.isFinalChallenge) {
          return a.isFinalChallenge ? 1 : -1;
        }
        return a.order - b.order || a.titleAr.localeCompare(b.titleAr);
      });

    const unlocked = partIdx === 0 || !part.requirePreviousPart || previousPartCompleted;
    let partCompletedCount = 0;
    let prevLessonCompleted = true;
    let allRegularLessonsCompleted = true;

    const nodes: JourneyLessonNodeView[] = partLessons.map((lesson, lessonIdx) => {
      const progress = progressByLessonId[lesson.id];
      const isCompleted = progress?.status === 'completed';

      totalLessons += 1;
      if (isCompleted) {
        completedLessons += 1;
        partCompletedCount += 1;
        earnedXp += Math.max(0, progress?.earnedXp || 0);
      }

      if (!lesson.isFinalChallenge && !isCompleted) {
        allRegularLessonsCompleted = false;
      }

      let isLessonUnlocked = false;
      if (unlocked) {
        if (isCompleted) {
          isLessonUnlocked = true;
        } else if (lesson.isFinalChallenge) {
          isLessonUnlocked = allRegularLessonsCompleted;
        } else if (lessonIdx === 0 || !lesson.requirePreviousLesson) {
          isLessonUnlocked = true;
        } else {
          isLessonUnlocked = prevLessonCompleted;
        }
      }

      let state: JourneyLessonNodeView['state'];
      if (isCompleted) {
        state = 'completed';
      } else if (isLessonUnlocked && !assignedCurrent) {
        state = 'current';
        assignedCurrent = true;
        nextLesson = lesson;
      } else if (isLessonUnlocked) {
        // Unlocked subsequent optional lessons can still be opened, highlighted cleanly as current-accessible
        state = 'current';
      } else {
        state = 'locked';
      }

      if (!lesson.isFinalChallenge) {
        prevLessonCompleted = isCompleted;
      }

      return { lesson, state, progress };
    });

    const partCompleted = partLessons.length > 0 && partCompletedCount === partLessons.length;
    if (partCompleted) {
      earnedXp += Math.max(0, part.xpBonus || 0);
    }
    previousPartCompleted = partCompleted;

    return {
      part,
      unlocked,
      completed: partCompleted,
      completedLessonsCount: partCompletedCount,
      totalLessonsCount: partLessons.length,
      nodes,
    };
  });

  const completionPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return {
    subject,
    parts: partViews,
    totalLessons,
    completedLessons,
    completionPercent,
    earnedXp,
    nextLesson,
  };
}

/**
 * Checks strictly whether a given lesson is accessible (never locked).
 * Used both in UI click handlers AND before opening any lesson via URL/state.
 */
export function canStudentOpenLesson(
  pathView: JourneySubjectPathView | null,
  lessonId: string
): boolean {
  if (!pathView) return false;
  for (const partView of pathView.parts) {
    for (const node of partView.nodes) {
      if (node.lesson.id === lessonId) {
        return node.state !== 'locked';
      }
    }
  }
  return false;
}

/**
 * Derives prerequisite lesson IDs for Firestore security-rule enforcement.
 */
export function computePrerequisiteLinks(
  allParts: readonly JourneyPart[],
  allLessons: readonly JourneyLesson[],
  subjectId: string
): Map<string, { previousLessonId: string; previousPartFinalLessonId: string }> {
  const result = new Map<string, { previousLessonId: string; previousPartFinalLessonId: string }>();
  const parts = [...allParts]
    .filter((p) => p.subjectId === subjectId && p.status === 'published')
    .sort((a, b) => a.order - b.order);

  let prevPartGateLessonId = '';
  for (const part of parts) {
    const lessons = [...allLessons]
      .filter((l) => l.partId === part.id && l.status === 'published')
      .sort((a, b) => {
        if (a.isFinalChallenge !== b.isFinalChallenge) return a.isFinalChallenge ? 1 : -1;
        return a.order - b.order;
      });

    let prevLessonId = '';
    for (let i = 0; i < lessons.length; i++) {
      const lesson = lessons[i];
      result.set(lesson.id, {
        previousLessonId: i > 0 && lesson.requirePreviousLesson ? prevLessonId : '',
        previousPartFinalLessonId: i === 0 && part.requirePreviousPart ? prevPartGateLessonId : '',
      });
      prevLessonId = lesson.id;
    }
    if (lessons.length > 0) {
      prevPartGateLessonId = lessons[lessons.length - 1].id;
    }
  }
  return result;
}

/**
 * Validates ordering answer against stored canonical order of step IDs.
 */
export function checkOrderingSubmission(
  submittedIds: readonly string[],
  correctIds: readonly string[]
): { isCorrect: boolean; correctPositions: number; total: number } {
  const total = correctIds.length;
  if (total === 0 || submittedIds.length !== total) {
    return { isCorrect: false, correctPositions: 0, total };
  }
  let correctPositions = 0;
  for (let i = 0; i < total; i++) {
    if (submittedIds[i] === correctIds[i]) correctPositions += 1;
  }
  return {
    isCorrect: correctPositions === total,
    correctPositions,
    total,
  };
}

/**
 * Creates a clean empty student stats object.
 */
export function createEmptyStudentJourneyStats(userId: string): StudentJourneyStats {
  return {
    userId,
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: '',
    lessonsCompletedCount: 0,
    partsCompletedCount: 0,
    completedLessonIds: [],
    completedPartIds: [],
    earnedAchievementIds: [],
    subjectXp: {},
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Generates a safe Firestore-compliant document ID for Journey entities.
 */
export function buildSafeJourneyId(prefix: string, rawSeed?: string): string {
  const slug = (rawSeed || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const rand = Math.random().toString(36).slice(2, 7);
  const base = slug ? `${prefix}-${slug}-${rand}` : `${prefix}-${Date.now().toString(36)}-${rand}`;
  return base.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
}
