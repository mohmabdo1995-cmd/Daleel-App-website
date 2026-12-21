import { McqDifficulty, McqQuestion } from '../../types';

const FIRESTORE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_DIFFICULTIES: readonly McqDifficulty[] = ['easy', 'medium', 'hard'];

export interface McqRejectedItem {
  index: number;
  id?: string;
  reasonAr: string;
}

export interface McqImportMeta {
  subject: string;
  topic: string;
  answerIndexBase: 0 | 1;
}

export interface McqImportValidationResult {
  fileErrorAr: string | null;
  meta: McqImportMeta | null;
  accepted: McqQuestion[];
  rejected: McqRejectedItem[];
  counts: {
    total: number;
    accepted: number;
    rejected: number;
    easy: number;
    medium: number;
    hard: number;
  };
}

function emptyResult(fileErrorAr: string): McqImportValidationResult {
  return {
    fileErrorAr,
    meta: null,
    accepted: [],
    rejected: [],
    counts: { total: 0, accepted: 0, rejected: 0, easy: 0, medium: 0, hard: 0 },
  };
}

/**
 * Validates and normalizes an uploaded MCQ JSON file before writing anything to Firestore.
 * Supports `meta.answer_index_base` of `0` (default) or `1` (automatically converted to 0-based).
 * Reports all rejection reasons clearly in Arabic.
 */
export function validateMcqImportPayload(
  rawJsonText: string,
  options?: { overrideSubject?: string; overrideTopic?: string }
): McqImportValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    return emptyResult('صيغة ملف JSON غير صالحة. يرجى التأكد من سلامة الأقواس والفواصل وعلامات التنصيص.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return emptyResult('بنية الملف غير صحيحة. يجب أن يكون الجذر كائناً يحتوي على meta و questions.');
  }

  const root = parsed as Record<string, unknown>;
  const rawMeta = root.meta && typeof root.meta === 'object' && !Array.isArray(root.meta)
    ? (root.meta as Record<string, unknown>)
    : {};

  const overrideSubject = options?.overrideSubject?.trim() || '';
  const overrideTopic = options?.overrideTopic?.trim() || '';

  const metaSubject = overrideSubject || String(rawMeta.subject ?? '').trim();
  const metaTopic = overrideTopic || String(rawMeta.topic ?? '').trim();

  const rawBase = rawMeta.answer_index_base;
  let answerIndexBase: 0 | 1 = 0;
  if (rawBase !== undefined && rawBase !== null) {
    if (rawBase === 0 || rawBase === 1) {
      answerIndexBase = rawBase;
    } else {
      return emptyResult('قيمة meta.answer_index_base غير صالحة. يُسمح فقط بـ 0 أو 1.');
    }
  }

  if (!Array.isArray(root.questions)) {
    return emptyResult('الملف لا يحتوي على مصفوفة questions صالحة.');
  }

  if (root.questions.length === 0) {
    return emptyResult('مصفوفة questions فارغة ولا تحتوي على أي أسئلة للاستيراد.');
  }

  const accepted: McqQuestion[] = [];
  const rejected: McqRejectedItem[] = [];
  const seenIds = new Set<string>();
  let easy = 0;
  let medium = 0;
  let hard = 0;

  root.questions.forEach((rawItem, index) => {
    const rowNumber = index + 1;

    if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
      rejected.push({
        index: rowNumber,
        reasonAr: 'العنصر ليس كائناً صالحاً.',
      });
      return;
    }

    const item = rawItem as Record<string, unknown>;
    const id = typeof item.id === 'string' ? item.id.trim() : '';

    if (!id) {
      rejected.push({
        index: rowNumber,
        reasonAr: 'معرّف السؤال (id) مفقود أو فارغ.',
      });
      return;
    }

    if (!FIRESTORE_ID_REGEX.test(id)) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'معرّف السؤال (id) يحتوي على رموز غير مسموح بها (يُسمح بالحروف الإنجليزية والأرقام و - و _ فقط، وبحد أقصى 128 حرفاً).',
      });
      return;
    }

    if (seenIds.has(id)) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: `معرّف السؤال (id) مكرر داخل الملف: ${id}.`,
      });
      return;
    }

    const subject = overrideSubject || String(item.subject ?? metaSubject).trim();
    const topic = overrideTopic || String(item.topic ?? metaTopic).trim();

    if (!subject || subject.length > 120) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'اسم المادة (subject) مفقود أو يتجاوز الحد المسموح (120 حرفاً).',
      });
      return;
    }

    if (!topic || topic.length > 160) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'اسم الجزء/الموضوع (topic) مفقود أو يتجاوز الحد المسموح (160 حرفاً).',
      });
      return;
    }

    const rawDifficulty = typeof item.difficulty === 'string' ? item.difficulty.trim().toLowerCase() : '';
    if (!VALID_DIFFICULTIES.includes(rawDifficulty as McqDifficulty)) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'مستوى الصعوبة (difficulty) غير صالح. يجب أن يكون easy أو medium أو hard.',
      });
      return;
    }
    const difficulty = rawDifficulty as McqDifficulty;

    const questionText = typeof item.question === 'string' ? item.question.trim() : '';
    if (!questionText || questionText.length > 3000) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'نص السؤال (question) مفقود أو طويل جداً (الحد الأقصى 3000 حرف).',
      });
      return;
    }

    if (!Array.isArray(item.options) || item.options.length !== 4) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: `يجب أن يحتوي السؤال على 4 خيارات بالضبط (الموجود: ${Array.isArray(item.options) ? item.options.length : 0}).`,
      });
      return;
    }

    const normalizedOptions = item.options.map((opt) => (typeof opt === 'string' ? opt.trim() : ''));
    if (normalizedOptions.some((opt) => !opt || opt.length > 1000)) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'أحد الخيارات فارغ أو غير نصي أو يتجاوز 1000 حرف.',
      });
      return;
    }

    const rawAnswer = item.answer;
    if (typeof rawAnswer !== 'number' || !Number.isInteger(rawAnswer)) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'مؤشر الإجابة الصحيحة (answer) يجب أن يكون رقماً صحيحاً.',
      });
      return;
    }

    const normalizedAnswer = answerIndexBase === 1 ? rawAnswer - 1 : rawAnswer;
    if (normalizedAnswer < 0 || normalizedAnswer > 3) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr:
          answerIndexBase === 1
            ? 'قيمة answer خارج النطاق المسموح (1 إلى 4).'
            : 'قيمة answer خارج النطاق المسموح (0 إلى 3).',
      });
      return;
    }

    const explanation = typeof item.explanation === 'string' ? item.explanation.trim() : '';
    if (!explanation || explanation.length > 4000) {
      rejected.push({
        index: rowNumber,
        id,
        reasonAr: 'الشرح (explanation) مطلوب ولا يمكن أن يكون فارغاً (الحد الأقصى 4000 حرف).',
      });
      return;
    }

    const normalized: McqQuestion = {
      id,
      subject,
      topic,
      difficulty,
      question: questionText,
      options: normalizedOptions as [string, string, string, string],
      answer: normalizedAnswer,
      explanation,
    };

    if (typeof item.evidence === 'string' && item.evidence.trim()) {
      normalized.evidence = item.evidence.trim().slice(0, 2000);
    }

    if (typeof item.slide === 'number' && Number.isFinite(item.slide)) {
      normalized.slide = item.slide;
    } else if (typeof item.slide === 'string' && item.slide.trim()) {
      normalized.slide = item.slide.trim().slice(0, 40);
    }

    seenIds.add(id);
    accepted.push(normalized);
    if (difficulty === 'easy') easy += 1;
    else if (difficulty === 'medium') medium += 1;
    else hard += 1;
  });

  return {
    fileErrorAr: null,
    meta: {
      subject: metaSubject,
      topic: metaTopic,
      answerIndexBase,
    },
    accepted,
    rejected,
    counts: {
      total: root.questions.length,
      accepted: accepted.length,
      rejected: rejected.length,
      easy,
      medium,
      hard,
    },
  };
}
