import {
  McqAttemptQuestion,
  McqDifficulty,
  McqDifficultyFilter,
  McqMetaIndex,
  McqQuestion,
  McqReviewItem,
  McqScoreResult,
  McqStudentQuestion,
  McqSubjectMeta,
} from '../../types';
import { MCQ_STRINGS } from './mcqStrings';

/**
 * Pure Fisher-Yates shuffle returning a new array without mutating the source.
 */
export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Splits an array into chunks of at most `size` items (used for Firestore `in` queries capped at 30).
 */
export function chunkArray<T>(items: readonly T[], size = 30): T[][] {
  if (size <= 0) return [Array.from(items)];
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

/**
 * Strips administrator-only review fields (`evidence`, `slide`) before exposing a question to students.
 */
export function sanitizeQuestionForStudent(question: McqQuestion): McqStudentQuestion {
  const { evidence: _evidence, slide: _slide, ...studentSafe } = question;
  return studentSafe;
}

/**
 * Randomly selects up to `requestedCount` questions, shuffles question order,
 * independently shuffles the 4 options of every question, and remaps `correctIndex`.
 */
export function prepareQuizAttempt(
  questions: readonly McqQuestion[],
  requestedCount: number,
  rng: () => number = Math.random
): McqAttemptQuestion[] {
  if (!questions.length || requestedCount <= 0) return [];

  const shuffledPool = shuffleArray(questions, rng);
  const selected = shuffledPool.slice(0, Math.min(requestedCount, shuffledPool.length));

  return selected.map((rawQuestion) => {
    const safeQuestion = sanitizeQuestionForStudent(rawQuestion);
    const taggedOptions = safeQuestion.options.map((text, originalIndex) => ({
      text,
      originalIndex,
    }));

    const shuffledTagged = shuffleArray(taggedOptions, rng);
    const correctIndex = shuffledTagged.findIndex(
      (entry) => entry.originalIndex === safeQuestion.answer
    );

    const shuffledOptions = shuffledTagged.map((entry) => entry.text) as [
      string,
      string,
      string,
      string,
    ];

    return {
      question: safeQuestion,
      shuffledOptions,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
    };
  });
}

/**
 * Returns a short encouraging Arabic message based on the percentage score.
 */
export function getScoreEncouragementAr(percentage: number): string {
  if (percentage >= 90) return MCQ_STRINGS.scoreExcellent;
  if (percentage >= 75) return MCQ_STRINGS.scoreVeryGood;
  if (percentage >= 50) return MCQ_STRINGS.scoreGood;
  return MCQ_STRINGS.scoreNeedsPractice;
}

/**
 * Pure, independently testable scoring function for an MCQ attempt.
 * Keeps all scoring logic strictly decoupled from UI components.
 */
export function scoreMcqAttempt(
  attempt: readonly McqAttemptQuestion[],
  selectedAnswers: Record<string, number | undefined>
): McqScoreResult {
  const total = attempt.length;
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  const items: McqReviewItem[] = attempt.map((entry) => {
    const q = entry.question;
    const rawSelection = selectedAnswers[q.id];
    const hasSelection =
      typeof rawSelection === 'number' &&
      Number.isInteger(rawSelection) &&
      rawSelection >= 0 &&
      rawSelection < entry.shuffledOptions.length;

    let status: McqReviewItem['status'];
    if (!hasSelection) {
      status = 'unanswered';
      unanswered += 1;
    } else if (rawSelection === entry.correctIndex) {
      status = 'correct';
      correct += 1;
    } else {
      status = 'wrong';
      wrong += 1;
    }

    return {
      questionId: q.id,
      question: q.question,
      subject: q.subject,
      topic: q.topic,
      difficulty: q.difficulty,
      options: entry.shuffledOptions,
      selectedIndex: hasSelection ? rawSelection : null,
      correctIndex: entry.correctIndex,
      status,
      explanation: q.explanation,
    };
  });

  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    total,
    correct,
    wrong,
    unanswered,
    percentage,
    messageAr: getScoreEncouragementAr(percentage),
    items,
  };
}

/**
 * Calculates live available question count from the cached `mcq_meta/index` document
 * without incurring any extra Firestore reads.
 */
export function getAvailableCountFromMeta(
  meta: McqMetaIndex | null,
  subject: string,
  selectedTopics: readonly string[],
  difficulty: McqDifficultyFilter
): number {
  if (!meta || !subject || selectedTopics.length === 0) return 0;
  const subjectMeta = meta.subjects?.[subject];
  if (!subjectMeta || !subjectMeta.topics) return 0;

  let count = 0;
  for (const topicName of selectedTopics) {
    const topicMeta = subjectMeta.topics[topicName];
    if (!topicMeta || topicMeta.active === false) continue;
    if (difficulty === 'all') {
      count += topicMeta.total || 0;
    } else {
      count += topicMeta[difficulty] || 0;
    }
  }
  return count;
}

/**
 * Computes an accurate `mcq_meta/index` subjects map from the actual database question list,
 * while optionally preserving empty admin-managed subjects/topics and active/order flags.
 */
export function buildMetaIndexFromQuestions(
  questions: readonly Pick<McqQuestion, 'subject' | 'topic' | 'difficulty'>[],
  preserveMeta?: Record<string, McqSubjectMeta> | null
): Record<string, McqSubjectMeta> {
  const subjects: Record<string, McqSubjectMeta> = {};

  // Preserve admin-created empty subjects/topics and flags (active / order)
  if (preserveMeta) {
    for (const [subjectName, subjMeta] of Object.entries(preserveMeta)) {
      const preservedTopics: McqSubjectMeta['topics'] = {};
      if (subjMeta?.topics) {
        for (const [topicName, topicMeta] of Object.entries(subjMeta.topics)) {
          preservedTopics[topicName] = {
            total: 0,
            easy: 0,
            medium: 0,
            hard: 0,
            ...(topicMeta?.active === false ? { active: false } : {}),
          };
        }
      }
      subjects[subjectName] = {
        total: 0,
        topics: preservedTopics,
        ...(subjMeta?.active === false ? { active: false } : {}),
        ...(typeof subjMeta?.order === 'number' ? { order: subjMeta.order } : {}),
      };
    }
  }

  for (const q of questions) {
    const subjectName = String(q.subject || '').trim();
    const topicName = String(q.topic || '').trim();
    const difficulty = q.difficulty as McqDifficulty;
    if (!subjectName || !topicName) continue;
    if (difficulty !== 'easy' && difficulty !== 'medium' && difficulty !== 'hard') continue;

    if (!subjects[subjectName]) {
      subjects[subjectName] = {
        total: 0,
        topics: {},
      };
    }
    const subj = subjects[subjectName];
    if (!subj.topics[topicName]) {
      subj.topics[topicName] = { total: 0, easy: 0, medium: 0, hard: 0 };
    }

    subj.total += 1;
    subj.topics[topicName].total += 1;
    subj.topics[topicName][difficulty] += 1;
  }

  return subjects;
}

/**
 * Sorts subject names cleanly by optional `order` field then alphabetically.
 */
export function sortSubjectNames(subjectsMap: Record<string, McqSubjectMeta>): string[] {
  return Object.keys(subjectsMap).sort((a, b) => {
    const orderA =
      typeof subjectsMap[a]?.order === 'number' ? (subjectsMap[a].order as number) : Number.MAX_SAFE_INTEGER;
    const orderB =
      typeof subjectsMap[b]?.order === 'number' ? (subjectsMap[b].order as number) : Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return a.localeCompare(b);
  });
}
