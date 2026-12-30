import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../../services/firebase';
import {
  JOURNEY_COLLECTIONS,
  JourneyService,
  mapJourneyErrorAr,
} from '../../../services/journeyService';
import {
  JourneyActivityType,
  JourneyLesson,
  JourneyPart,
  JourneySubject,
} from '../../../types/journey';
import { JourneySeedBundle } from './journeyDiagrams';
import { YEAR1_JOURNEY_SEED } from './year1Seed';
import { YEAR2_JOURNEY_SEED } from './year2Seed';
import { YEAR3_JOURNEY_SEED } from './year3Seed';

export interface JourneySeedBatch {
  id: 'year-1' | 'year-2' | 'year-3';
  labelAr: string;
  curriculumRef: string;
  reusedSubjectIds: readonly string[];
  bundle: JourneySeedBundle;
}

export const EXISTING_YEAR1_REUSED_SUBJECT_IDS = [
  'subj-anatomy-ankqp',
  'subj-physiology-b5s10',
  'subj-biochemistry-1176r',
] as const;

export const ALL_JOURNEY_SEED_BATCHES: readonly JourneySeedBatch[] = [
  {
    id: 'year-1',
    labelAr: 'السنة الأولى',
    curriculumRef: 'Semester 2',
    reusedSubjectIds: EXISTING_YEAR1_REUSED_SUBJECT_IDS,
    bundle: YEAR1_JOURNEY_SEED,
  },
  {
    id: 'year-2',
    labelAr: 'السنة الثانية',
    curriculumRef: 'Semester 3 & 4',
    reusedSubjectIds: [],
    bundle: YEAR2_JOURNEY_SEED,
  },
  {
    id: 'year-3',
    labelAr: 'السنة الثالثة',
    curriculumRef: 'Semester 5',
    reusedSubjectIds: [],
    bundle: YEAR3_JOURNEY_SEED,
  },
];

export interface JourneySeedBatchSummary {
  id: 'year-1' | 'year-2' | 'year-3';
  labelAr: string;
  curriculumRef: string;
  newSubjectsCount: number;
  reusedSubjectsCount: number;
  partsCount: number;
  lessonsCount: number;
  activitiesCount: number;
}

export interface JourneySeedSummary {
  batches: JourneySeedBatchSummary[];
  totalNewSubjects: number;
  totalReusedSubjects: number;
  totalParts: number;
  totalLessons: number;
  totalActivities: number;
  activityTypeCounts: Record<JourneyActivityType, number>;
}

export interface JourneyImportProgress {
  current: number;
  total: number;
  percent: number;
  phaseLabel: string;
}

export interface JourneyImportError {
  kind: 'year' | 'subject' | 'part' | 'lesson' | 'sync';
  id: string;
  label: string;
  message: string;
}

export interface JourneyImportResult {
  createdSubjects: number;
  skippedSubjects: number;
  createdParts: number;
  skippedParts: number;
  createdLessons: number;
  skippedLessons: number;
  syncedSubjects: number;
  errors: JourneyImportError[];
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export function getJourneySeedSummary(): JourneySeedSummary {
  const activityTypeCounts: Record<JourneyActivityType, number> = {
    reading: 0,
    flashcards: 0,
    matching: 0,
    diagram_label: 0,
    ordering: 0,
    true_false: 0,
    quick_challenge: 0,
    medical_mcq: 0,
    fill_blank: 0,
    image_identification: 0,
    timed_challenge: 0,
    clinical_case: 0,
    mistakes_review: 0,
    unit_review: 0,
    legendary_challenge: 0,
  };

  let totalNewSubjects = 0;
  let totalReusedSubjects = 0;
  let totalParts = 0;
  let totalLessons = 0;
  let totalActivities = 0;

  const batches: JourneySeedBatchSummary[] = ALL_JOURNEY_SEED_BATCHES.map((batch) => {
    const newSubjectsCount = batch.bundle.subjects.length;
    const reusedSubjectsCount = batch.reusedSubjectIds.length;
    const partsCount = batch.bundle.parts.length;
    const lessonsCount = batch.bundle.lessons.length;
    let activitiesCount = 0;

    for (const lesson of batch.bundle.lessons) {
      for (const act of lesson.activities) {
        activitiesCount += 1;
        activityTypeCounts[act.type] = (activityTypeCounts[act.type] || 0) + 1;
      }
    }

    totalNewSubjects += newSubjectsCount;
    totalReusedSubjects += reusedSubjectsCount;
    totalParts += partsCount;
    totalLessons += lessonsCount;
    totalActivities += activitiesCount;

    return {
      id: batch.id,
      labelAr: batch.labelAr,
      curriculumRef: batch.curriculumRef,
      newSubjectsCount,
      reusedSubjectsCount,
      partsCount,
      lessonsCount,
      activitiesCount,
    };
  });

  return {
    batches,
    totalNewSubjects,
    totalReusedSubjects,
    totalParts,
    totalLessons,
    totalActivities,
    activityTypeCounts,
  };
}

/**
 * Safely imports all 3 academic-year seed batches strictly as `draft` records.
 * - Requires an authenticated Admin session (`isAdmin()` in firestore.rules).
 * - Checks `getDoc()` before every write and skips any document whose ID already exists.
 * - Never overwrites, deletes, or auto-publishes any record.
 * - Never modifies existing published Anatomy Unit 1 / Lesson 1 or Community Medicine.
 */
export async function importAllJourneySeedsAsDraft(
  onProgress?: (progress: JourneyImportProgress) => void
): Promise<JourneyImportResult> {
  const result: JourneyImportResult = {
    createdSubjects: 0,
    skippedSubjects: 0,
    createdParts: 0,
    skippedParts: 0,
    createdLessons: 0,
    skippedLessons: 0,
    syncedSubjects: 0,
    errors: [],
  };

  const allSubjects: JourneySubject[] = ALL_JOURNEY_SEED_BATCHES.flatMap((b) => b.bundle.subjects);
  const allParts: JourneyPart[] = ALL_JOURNEY_SEED_BATCHES.flatMap((b) => b.bundle.parts);
  const allLessons: JourneyLesson[] = ALL_JOURNEY_SEED_BATCHES.flatMap((b) => b.bundle.lessons);

  const touchedSubjectIds = Array.from(
    new Set([
      ...EXISTING_YEAR1_REUSED_SUBJECT_IDS,
      ...allSubjects.map((s) => s.id),
      ...allParts.map((p) => p.subjectId),
    ])
  );

  const totalSteps = allSubjects.length + allParts.length + allLessons.length + touchedSubjectIds.length;
  let current = 0;
  const emit = (phaseLabel: string) => {
    const percent = totalSteps > 0 ? Math.min(100, Math.round((current / totalSteps) * 100)) : 100;
    onProgress?.({ current, total: totalSteps, percent, phaseLabel });
  };

  // Ensure academic years 1..3 exist before inserting subjects/parts/lessons.
  emit('جاري التحقق من وجود السنوات الدراسية...');
  try {
    const yChecks = await Promise.all(
      (['year-1', 'year-2', 'year-3'] as const).map((yId) =>
        getDoc(doc(db, JOURNEY_COLLECTIONS.years, yId))
      )
    );
    if (yChecks.some((snap) => !snap.exists())) {
      await JourneyService.initializeSixAcademicYears('published');
    }
  } catch (err) {
    result.errors.push({
      kind: 'year',
      id: 'years-check',
      label: 'السنوات الدراسية (1–3)',
      message: mapJourneyErrorAr(err, 'تعذر التحقق من السنوات الدراسية.'),
    });
  }

  // 1) Subjects (always draft, skip existing)
  for (const subj of allSubjects) {
    current += 1;
    emit(`جاري استيراد المواد (${subj.nameAr})...`);
    try {
      const ref = doc(db, JOURNEY_COLLECTIONS.subjects, subj.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        result.skippedSubjects += 1;
        continue;
      }
      const now = new Date().toISOString();
      const draftPayload: JourneySubject = {
        ...subj,
        status: 'draft',
        partsCount: 0,
        lessonsCount: 0,
        createdAt: subj.createdAt || now,
        updatedAt: now,
      };
      await setDoc(ref, stripUndefinedDeep(draftPayload));
      result.createdSubjects += 1;
    } catch (err) {
      result.errors.push({
        kind: 'subject',
        id: subj.id,
        label: subj.nameAr,
        message: mapJourneyErrorAr(err, 'تعذر حفظ المادة.'),
      });
    }
  }

  // 2) Parts / Units (always draft, skip existing)
  for (const part of allParts) {
    current += 1;
    emit(`جاري استيراد الوحدات (${part.titleAr})...`);
    try {
      const ref = doc(db, JOURNEY_COLLECTIONS.parts, part.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        result.skippedParts += 1;
        continue;
      }
      const now = new Date().toISOString();
      const draftPayload: JourneyPart = {
        ...part,
        status: 'draft',
        xpBonus: Math.max(0, Math.min(500, Math.round(part.xpBonus ?? 30))),
        requirePreviousPart: part.requirePreviousPart !== false,
        createdAt: part.createdAt || now,
        updatedAt: now,
      };
      await setDoc(ref, stripUndefinedDeep(draftPayload));
      result.createdParts += 1;
    } catch (err) {
      result.errors.push({
        kind: 'part',
        id: part.id,
        label: part.titleAr,
        message: mapJourneyErrorAr(err, 'تعذر حفظ الوحدة.'),
      });
    }
  }

  // 3) Lessons (always draft, skip existing)
  for (const lesson of allLessons) {
    current += 1;
    emit(`جاري استيراد الدروس (${lesson.titleAr})...`);
    try {
      const ref = doc(db, JOURNEY_COLLECTIONS.lessons, lesson.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        result.skippedLessons += 1;
        continue;
      }
      const now = new Date().toISOString();
      const draftPayload: JourneyLesson = {
        ...lesson,
        status: 'draft',
        xpReward: Math.max(0, Math.min(500, Math.round(lesson.xpReward ?? 20))),
        estimatedMinutes: Math.max(1, Math.min(180, Math.round(lesson.estimatedMinutes ?? 5))),
        requirePreviousLesson: lesson.requirePreviousLesson !== false,
        previousLessonId: '',
        previousPartFinalLessonId: '',
        activities: lesson.activities.map((a, idx) => ({ ...a, order: idx + 1 })),
        references: (lesson.references || []).map((r) => r.trim()).filter(Boolean).slice(0, 30),
        isDemo: false,
        createdAt: lesson.createdAt || now,
        updatedAt: now,
      };
      await setDoc(ref, stripUndefinedDeep(draftPayload));
      result.createdLessons += 1;
    } catch (err) {
      result.errors.push({
        kind: 'lesson',
        id: lesson.id,
        label: lesson.titleAr,
        message: mapJourneyErrorAr(err, 'تعذر حفظ الدرس.'),
      });
    }
  }

  // 4) Safely sync published counts/prerequisites for touched existing subjects
  for (const subjectId of touchedSubjectIds) {
    current += 1;
    emit(`جاري مزامنة العدادات والمتطلبات (${subjectId})...`);
    try {
      const subjSnap = await getDoc(doc(db, JOURNEY_COLLECTIONS.subjects, subjectId));
      if (!subjSnap.exists()) continue;
      await JourneyService.syncSubjectCountsAndPrerequisites(subjectId);
      result.syncedSubjects += 1;
    } catch (err) {
      result.errors.push({
        kind: 'sync',
        id: subjectId,
        label: subjectId,
        message: mapJourneyErrorAr(err, 'تعذر تحديث عدادات المادة.'),
      });
    }
  }

  JourneyService.clearCaches();
  emit('اكتملت عملية الاستيراد.');
  return result;
}
