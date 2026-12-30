import {
  JourneyActivity,
  JourneyActivityType,
  JourneyClinicalCaseActivityData,
  JourneyEmbeddedQuestion,
  JourneyFillBlankActivityData,
  JourneyFillBlankItem,
  JourneyImageIdActivityData,
  JourneyLesson,
  JourneyMedicalMcqActivityData,
  JourneyQuickChallengeActivityData,
  JourneyTrueFalseActivityData,
} from '../../types/journey';

/**
 * Deterministic Fisher-Yates shuffle returning a new array.
 */
export function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Normalizes Arabic & English text for forgiving fill-in-the-blank grading:
 * - trims leading/trailing whitespace
 * - collapses repeated whitespace
 * - lowercases English letters
 * - removes Arabic diacritics (tashkeel) and tatweel
 * - normalizes alef variants (أ/إ/آ -> ا) and alef maqsura (ى -> ي)
 */
export function normalizeTextForGrading(raw: string): string {
  return (raw || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase();
}

export interface FillBlankGradeResult {
  allCorrect: boolean;
  blankResults: boolean[];
  correctCount: number;
  totalBlanks: number;
}

/**
 * Grades a fill-in-the-blank item across single or multiple blanks.
 */
export function gradeFillBlankItem(
  item: Pick<JourneyFillBlankItem, 'blanks'>,
  userAnswers: string[]
): FillBlankGradeResult {
  const blanks = item.blanks || [];
  if (blanks.length === 0) {
    return { allCorrect: true, blankResults: [], correctCount: 0, totalBlanks: 0 };
  }

  const blankResults = blanks.map((slot, idx) => {
    const candidate = normalizeTextForGrading(userAnswers[idx] || '');
    if (!candidate) return false;
    return (slot.acceptedAnswers || []).some(
      (accepted) => normalizeTextForGrading(accepted) === candidate
    );
  });

  const correctCount = blankResults.filter(Boolean).length;
  return {
    allCorrect: correctCount === blanks.length,
    blankResults,
    correctCount,
    totalBlanks: blanks.length,
  };
}

/**
 * Splits a fill-in-the-blank prompt template on `___` (3+ underscores).
 */
export function splitPromptOnBlanks(template: string): string[] {
  return (template || '').split(/_{3,}/);
}

/**
 * Grades any single JourneyEmbeddedQuestion safely.
 */
export function gradeEmbeddedQuestion(
  question: JourneyEmbeddedQuestion,
  response: {
    selectedIndex?: number | null;
    selectedBoolean?: boolean | null;
    blankAnswers?: string[];
  }
): boolean {
  if (question.kind === 'mcq' || question.kind === 'image_id') {
    return (
      typeof response.selectedIndex === 'number' &&
      response.selectedIndex === question.correctIndex
    );
  }
  if (question.kind === 'true_false') {
    return (
      typeof response.selectedBoolean === 'boolean' &&
      response.selectedBoolean === question.correctBoolean
    );
  }
  if (question.kind === 'fill_blank') {
    const res = gradeFillBlankItem(
      { blanks: question.blanks || [] },
      response.blankAnswers || []
    );
    return res.allCorrect;
  }
  return false;
}

/**
 * Extracts normalized, reusable question snapshots from existing lessons
 * so Unit Review, Legendary Challenge, and Timed Challenge reuse content
 * instead of duplicating data in Firestore.
 */
export function extractEmbeddedQuestionsFromLessons(
  lessons: JourneyLesson[],
  sourceLessonIds?: string[],
  options?: { includeDraftActivities?: boolean }
): JourneyEmbeddedQuestion[] {
  const allowedIds =
    sourceLessonIds && sourceLessonIds.length > 0 ? new Set(sourceLessonIds) : null;
  const collected: JourneyEmbeddedQuestion[] = [];

  for (const lesson of lessons) {
    if (allowedIds && !allowedIds.has(lesson.id)) continue;
    const activities = lesson.activities || [];

    for (const act of activities) {
      if (!options?.includeDraftActivities && act.status === 'draft') continue;
      if (
        act.type === 'unit_review' ||
        act.type === 'legendary_challenge' ||
        act.type === 'mistakes_review'
      ) {
        continue;
      }

      const baseMeta = {
        sourceLessonId: lesson.id,
        sourceLessonTitle: lesson.titleAr,
        sourceActivityId: act.id,
        sourceActivityType: act.type as JourneyActivityType,
      };

      if (act.type === 'medical_mcq') {
        const d = act.data as JourneyMedicalMcqActivityData;
        for (const item of d.items || []) {
          collected.push({
            id: `${act.id}__${item.id}`,
            kind: 'mcq',
            prompt: item.prompt,
            imageUrl: item.imageUrl,
            imageCaption: item.imageCaption,
            medicalTermEn: item.medicalTermEn,
            topicTag: item.topicTag || lesson.titleAr,
            options: item.options,
            correctIndex: item.correctIndex,
            explanation: item.explanation,
            ...baseMeta,
          });
        }
      } else if (act.type === 'quick_challenge') {
        const d = act.data as JourneyQuickChallengeActivityData;
        for (const item of d.items || []) {
          collected.push({
            id: `${act.id}__${item.id}`,
            kind: 'mcq',
            prompt: item.prompt,
            topicTag: lesson.titleAr,
            options: [...item.options],
            correctIndex: item.correctIndex,
            explanation: item.explanation,
            ...baseMeta,
          });
        }
      } else if (act.type === 'image_identification') {
        const d = act.data as JourneyImageIdActivityData;
        for (const item of d.items || []) {
          collected.push({
            id: `${act.id}__${item.id}`,
            kind: 'image_id',
            prompt: item.prompt,
            imageUrl: item.imageUrl,
            imageCaption: item.imageCaption,
            topicTag: item.categoryTag || lesson.titleAr,
            options: item.options,
            correctIndex: item.correctIndex,
            explanation: item.explanation,
            ...baseMeta,
          });
        }
      } else if (act.type === 'true_false') {
        const d = act.data as JourneyTrueFalseActivityData;
        if (d.statements && d.statements.length > 0) {
          for (const st of d.statements) {
            collected.push({
              id: `${act.id}__${st.id}`,
              kind: 'true_false',
              prompt: st.statement,
              imageUrl: st.imageUrl,
              imageCaption: st.imageCaption,
              medicalTermEn: st.medicalTermEn,
              topicTag: st.topicTag || lesson.titleAr,
              correctBoolean: st.correctAnswer,
              explanation: st.explanation,
              ...baseMeta,
            });
          }
        } else if (d.statement) {
          collected.push({
            id: `${act.id}__tf`,
            kind: 'true_false',
            prompt: d.statement,
            imageUrl: d.imageUrl,
            imageCaption: d.imageCaption,
            medicalTermEn: d.medicalTermEn,
            topicTag: lesson.titleAr,
            correctBoolean: d.correctAnswer,
            explanation: d.explanation,
            ...baseMeta,
          });
        }
      } else if (act.type === 'fill_blank') {
        const d = act.data as JourneyFillBlankActivityData;
        for (const item of d.items || []) {
          collected.push({
            id: `${act.id}__${item.id}`,
            kind: 'fill_blank',
            prompt: item.promptTemplate,
            promptTemplate: item.promptTemplate,
            blanks: item.blanks,
            inputMode: item.inputMode,
            wordBank: item.wordBank,
            imageUrl: item.imageUrl,
            medicalTermEn: item.medicalTermEn,
            topicTag: item.topicTag || lesson.titleAr,
            explanation: item.explanation,
            ...baseMeta,
          });
        }
      } else if (act.type === 'clinical_case') {
        const d = act.data as JourneyClinicalCaseActivityData;
        for (const stage of d.stages || []) {
          if (stage.question) {
            collected.push({
              ...stage.question,
              id: `${act.id}__${stage.id}`,
              topicTag: stage.question.topicTag || stage.title || lesson.titleAr,
              ...baseMeta,
            });
          }
        }
      }
    }
  }

  return collected;
}

/**
 * Computes strengths and weak topics from answered questions for Unit Review / Legendary Challenge.
 */
export interface TopicBreakdownRow {
  topic: string;
  correct: number;
  total: number;
  accuracyPercent: number;
}

export function computeTopicBreakdown(
  questions: JourneyEmbeddedQuestion[],
  resultsByQuestionId: Record<string, boolean>
): {
  rows: TopicBreakdownRow[];
  strengths: TopicBreakdownRow[];
  weakTopics: TopicBreakdownRow[];
} {
  const buckets = new Map<string, { correct: number; total: number }>();

  for (const q of questions) {
    if (!(q.id in resultsByQuestionId)) continue;
    const topic = (q.topicTag || q.sourceLessonTitle || 'مفاهيم عامة').trim();
    const cur = buckets.get(topic) || { correct: 0, total: 0 };
    cur.total += 1;
    if (resultsByQuestionId[q.id]) cur.correct += 1;
    buckets.set(topic, cur);
  }

  const rows: TopicBreakdownRow[] = Array.from(buckets.entries()).map(([topic, val]) => ({
    topic,
    correct: val.correct,
    total: val.total,
    accuracyPercent: val.total > 0 ? Math.round((val.correct / val.total) * 100) : 0,
  }));

  rows.sort((a, b) => b.accuracyPercent - a.accuracyPercent);

  return {
    rows,
    strengths: rows.filter((r) => r.accuracyPercent >= 75),
    weakTopics: rows.filter((r) => r.accuracyPercent < 75),
  };
}

// ==================== Persistent Timer Helpers (Survives Refresh) ====================

export function buildTimerStorageKey(userId: string | null, lessonId: string, activityId: string): string {
  return `daleelak_journey_timer_v1_${userId || 'guest'}_${lessonId}_${activityId}`;
}

export function getOrInitPersistentTimerEndAt(storageKey: string, durationSeconds: number): number {
  const safeDurationMs = Math.max(5, Math.round(durationSeconds)) * 1000;
  const fallback = Date.now() + safeDurationMs;
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > Date.now() - safeDurationMs * 2) {
        return parsed;
      }
    }
    window.localStorage.setItem(storageKey, String(fallback));
    return fallback;
  } catch {
    return fallback;
  }
}

export function getRemainingSecondsFromEndAt(endAtMs: number, nowMs: number = Date.now()): number {
  return Math.max(0, Math.ceil((endAtMs - nowMs) / 1000));
}

export function clearPersistentTimer(storageKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // ignore storage errors
  }
}

// ==================== Legendary Challenge Attempt Tracking ====================

export function buildAttemptStorageKey(userId: string | null, lessonId: string, activityId: string): string {
  return `daleelak_journey_attempts_v1_${userId || 'guest'}_${lessonId}_${activityId}`;
}

export function getLegendaryAttempts(storageKey: string): { attemptsUsed: number; bestScore: number; passed: boolean } {
  if (typeof window === 'undefined') return { attemptsUsed: 0, bestScore: 0, passed: false };
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { attemptsUsed: 0, bestScore: 0, passed: false };
    const parsed = JSON.parse(raw) as Partial<{ attemptsUsed: number; bestScore: number; passed: boolean }>;
    return {
      attemptsUsed: Math.max(0, Number(parsed.attemptsUsed) || 0),
      bestScore: Math.max(0, Math.min(100, Number(parsed.bestScore) || 0)),
      passed: Boolean(parsed.passed),
    };
  } catch {
    return { attemptsUsed: 0, bestScore: 0, passed: false };
  }
}

export function recordLegendaryAttempt(
  storageKey: string,
  scorePercent: number,
  passed: boolean
): { attemptsUsed: number; bestScore: number; passed: boolean } {
  const prev = getLegendaryAttempts(storageKey);
  const next = {
    attemptsUsed: prev.attemptsUsed + 1,
    bestScore: Math.max(prev.bestScore, Math.round(scorePercent)),
    passed: prev.passed || passed,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

/**
 * Generates a stable, Firestore-safe mistake document ID per lesson+activity+question.
 */
export function buildMistakeRecordId(lessonId: string, activityId: string, questionId: string): string {
  const clean = `${lessonId}__${activityId}__${questionId}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return clean || `mk_${Date.now()}`;
}

/**
 * Filters activities visible to students (hides draft activities inside published lessons).
 */
export function getVisibleLessonActivities(lesson: JourneyLesson, previewMode = false): JourneyActivity[] {
  const sorted = [...(lesson.activities || [])].sort((a, b) => a.order - b.order);
  if (previewMode) return sorted;
  return sorted.filter((a) => a.status !== 'draft');
}
