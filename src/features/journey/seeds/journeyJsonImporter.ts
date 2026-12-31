import { doc, getDoc, writeBatch } from 'firebase/firestore';
import { db } from '../../../services/firebase';
import { AdminAuthService } from '../../../services/adminAuth';
import {
  JOURNEY_COLLECTIONS,
  JourneyService,
  mapJourneyErrorAr,
} from '../../../services/journeyService';
import {
  JourneyActivity,
  JourneyActivityData,
  JourneyActivityType,
  JourneyEmbeddedQuestion,
  JourneyLesson,
  JourneyPart,
  JourneySubject,
} from '../../../types/journey';
import { buildSafeJourneyId } from '../journeyEngine';
import {
  JourneyImportError,
  JourneyImportProgress,
  JourneyImportResult,
} from './journeySeedImporter';

export const SUPPORTED_JOURNEY_JSON_SCHEMA_VERSION = 1;
export const MAX_JSON_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per uploaded file
export const MAX_IMPORT_SUBJECTS = 100;
export const MAX_IMPORT_PARTS = 300;
export const MAX_IMPORT_LESSONS = 500;
export const MAX_ACTIVITIES_PER_LESSON = 40; // firestore.rules limit
export const MAX_REFERENCES_PER_LESSON = 30; // firestore.rules limit
export const FIRESTORE_DOC_MAX_BYTES = 1_000_000; // 1 MB hard Firestore cap
export const LESSON_DOC_WARN_BYTES = 750_000;
export const WRITE_BATCH_MAX_OPS = 25; // Safe chunk size for resumable imports
export const WRITE_BATCH_MAX_BYTES = 3_500_000; // Well under Firestore 10 MB batch cap

export const EXISTING_YEAR1_SUBJECT_IDS = [
  'subj-anatomy-ankqp',
  'subj-physiology-b5s10',
  'subj-biochemistry-1176r',
] as const;

export const VALID_ACTIVITY_TYPES: readonly JourneyActivityType[] = [
  'reading',
  'flashcards',
  'matching',
  'diagram_label',
  'ordering',
  'true_false',
  'quick_challenge',
  'medical_mcq',
  'fill_blank',
  'image_identification',
  'timed_challenge',
  'clinical_case',
  'mistakes_review',
  'unit_review',
  'legendary_challenge',
] as const;

const VALID_ACTIVITY_TYPE_SET = new Set<string>(VALID_ACTIVITY_TYPES);
const VALID_READING_KINDS = new Set(['heading', 'paragraph', 'callout', 'list', 'table', 'image']);
const VALID_TRUE_FALSE_STYLES = new Set([
  'statement',
  'spot_error',
  'clinical',
  'diagram',
  'concept',
  'final',
]);
const VALID_EMBEDDED_KINDS = new Set(['mcq', 'true_false', 'fill_blank', 'image_id']);
const VALID_REVEAL_SECTIONS = new Set(['hpi', 'findings', 'labs', 'attachments', 'none']);
const VALID_MISTAKE_SCOPES = new Set(['lesson', 'part', 'subject']);
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const SAFE_IMAGE_DATA_REGEX = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const SAFE_HTTPS_REGEX = /^https?:\/\/.+/i;

export interface JourneyJsonRawFile {
  fileName: string;
  rawText: string;
}

export interface JourneyJsonImportContext {
  /** Override/fallback year ID (e.g. 'year-1' .. 'year-6') selected by admin. */
  defaultYearId?: string;
  /** Force all imported parts/lessons to attach to this existing subject ID when set. */
  overrideSubjectId?: string;
  /** Create/use a new subject entered manually by the admin in the UI. */
  newSubjectOverride?: {
    id?: string;
    nameAr: string;
    nameEn: string;
    description?: string;
    icon?: string;
  };
  /** Fallback subject ID if not provided inside JSON (never overrides explicit JSON subject). */
  defaultSubjectId?: string;
  /** Fallback part ID if a standalone lesson omits partId. */
  defaultPartId?: string;
  /** Existing subject IDs already in Firestore (used to emit helpful info warnings). */
  existingSubjectIds?: readonly string[];
}

export interface JourneyJsonValidationIssue {
  level: 'error' | 'warning';
  fileName: string;
  lessonTitle?: string;
  activityTitle?: string;
  path: string;
  message: string;
}

export interface JourneyJsonFileSummary {
  fileName: string;
  detectedFormat: 'hierarchical' | 'bundle' | 'lessons_array' | 'single_lesson' | 'single_part' | 'single_subject';
  schemaVersion?: number;
  partsCount: number;
  lessonsCount: number;
  activitiesCount: number;
  errorsCount: number;
  warningsCount: number;
}

export interface JourneyJsonParsedBundle {
  subjects: JourneySubject[];
  parts: JourneyPart[];
  lessons: JourneyLesson[];
  files: JourneyJsonFileSummary[];
  totalActivities: number;
  activityTypeCounts: Partial<Record<JourneyActivityType, number>>;
  issues: JourneyJsonValidationIssue[];
}

export interface JourneyJsonImportOptions {
  onProgress?: (progress: JourneyImportProgress) => void;
}

export interface JourneyJsonImportResult extends JourneyImportResult {
  failedSubjects: number;
  failedParts: number;
  failedLessons: number;
  totalCreated: number;
  totalSkipped: number;
  totalFailed: number;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function byteLength(obj: unknown): number {
  const json = JSON.stringify(stripUndefinedDeep(obj));
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(json).length;
  }
  return json.length * 2;
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function isSafeImageUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.length > 350_000) return false;
  return SAFE_HTTPS_REGEX.test(trimmed) || SAFE_IMAGE_DATA_REGEX.test(trimmed);
}

function normalizeIsoDate(raw: unknown, fallback: string): string {
  if (typeof raw === 'string' && raw.trim().length >= 1 && raw.trim().length <= 50) {
    return raw.trim();
  }
  return fallback;
}

function makeIssue(
  level: 'error' | 'warning',
  fileName: string,
  path: string,
  message: string,
  lessonTitle?: string,
  activityTitle?: string
): JourneyJsonValidationIssue {
  return { level, fileName, path, message, lessonTitle, activityTitle };
}

function checkId(
  raw: unknown,
  prefix: string,
  seed: string | undefined,
  fileName: string,
  path: string,
  issues: JourneyJsonValidationIssue[],
  lessonTitle?: string,
  activityTitle?: string
): string {
  if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) {
    const generated = buildSafeJourneyId(prefix, seed);
    issues.push(
      makeIssue(
        'warning',
        fileName,
        `${path}.id`,
        `تم توليد معرّف تلقائياً لغيابه: ${generated}`,
        lessonTitle,
        activityTitle
      )
    );
    return generated;
  }
  if (typeof raw !== 'string') {
    issues.push(
      makeIssue(
        'error',
        fileName,
        `${path}.id`,
        'المعرّف (id) يجب أن يكون نصاً.',
        lessonTitle,
        activityTitle
      )
    );
    return '';
  }
  const trimmed = raw.trim();
  if (trimmed.length < 1 || trimmed.length > 128 || !SAFE_ID_REGEX.test(trimmed)) {
    issues.push(
      makeIssue(
        'error',
        fileName,
        `${path}.id`,
        `المعرّف "${trimmed}" غير صالح (المسموح أحرف إنجليزية وأرقام و _ و - بطول 1 إلى 128).`,
        lessonTitle,
        activityTitle
      )
    );
    return '';
  }
  return trimmed;
}

function validateFillBlankItem(
  item: unknown,
  fileName: string,
  path: string,
  issues: JourneyJsonValidationIssue[],
  lessonTitle: string,
  activityTitle: string
): boolean {
  if (!isPlainObject(item)) {
    issues.push(makeIssue('error', fileName, path, 'عنصر الفراغ يجب أن يكون كائناً.', lessonTitle, activityTitle));
    return false;
  }
  let ok = true;
  if (!isNonEmptyString(item.promptTemplate)) {
    issues.push(
      makeIssue('error', fileName, `${path}.promptTemplate`, 'حقل promptTemplate مطلوب في سؤال ملء الفراغ.', lessonTitle, activityTitle)
    );
    ok = false;
  } else if (!/_{3,}/.test(item.promptTemplate)) {
    issues.push(
      makeIssue('error', fileName, `${path}.promptTemplate`, 'يجب أن يحتوي promptTemplate على ___ لكل فراغ.', lessonTitle, activityTitle)
    );
    ok = false;
  }
  if (!Array.isArray(item.blanks) || item.blanks.length === 0) {
    issues.push(
      makeIssue('error', fileName, `${path}.blanks`, 'يجب أن يحتوي blanks على فراغ واحد على الأقل.', lessonTitle, activityTitle)
    );
    ok = false;
  } else {
    item.blanks.forEach((slot, sIdx) => {
      if (!isPlainObject(slot)) {
        issues.push(makeIssue('error', fileName, `${path}.blanks[${sIdx}]`, 'كل فراغ يجب أن يكون كائناً.', lessonTitle, activityTitle));
        ok = false;
        return;
      }
      if (!isNonEmptyString(slot.id)) {
        issues.push(makeIssue('warning', fileName, `${path}.blanks[${sIdx}].id`, 'تم توليد معرّف للفراغ تلقائياً.', lessonTitle, activityTitle));
        slot.id = buildSafeJourneyId('blank', String(sIdx + 1));
      }
      if (
        !Array.isArray(slot.acceptedAnswers) ||
        slot.acceptedAnswers.filter((a) => isNonEmptyString(a)).length === 0
      ) {
        issues.push(
          makeIssue(
            'error',
            fileName,
            `${path}.blanks[${sIdx}].acceptedAnswers`,
            'يجب تحديد إجابة مقبولة واحدة على الأقل داخل acceptedAnswers.',
            lessonTitle,
            activityTitle
          )
        );
        ok = false;
      }
    });
  }
  if (item.inputMode !== 'type' && item.inputMode !== 'word_bank') {
    issues.push(
      makeIssue(
        'error',
        fileName,
        `${path}.inputMode`,
        'حقل inputMode يجب أن يكون "type" أو "word_bank".',
        lessonTitle,
        activityTitle
      )
    );
    ok = false;
  } else if (item.inputMode === 'word_bank' && (!Array.isArray(item.wordBank) || item.wordBank.length === 0)) {
    issues.push(
      makeIssue(
        'warning',
        fileName,
        `${path}.wordBank`,
        'inputMode هو word_bank لكن قائمة wordBank فارغة.',
        lessonTitle,
        activityTitle
      )
    );
  }
  if (typeof item.explanation !== 'string') {
    issues.push(
      makeIssue('error', fileName, `${path}.explanation`, 'حقل explanation مطلوب (نص).', lessonTitle, activityTitle)
    );
    ok = false;
  }
  if (typeof item.imageUrl === 'string' && item.imageUrl.trim() && !isSafeImageUrl(item.imageUrl)) {
    issues.push(
      makeIssue('error', fileName, `${path}.imageUrl`, 'رابط الصورة غير صالح (يُقبل http/https أو data:image آمن فقط).', lessonTitle, activityTitle)
    );
    ok = false;
  }
  return ok;
}

function validateEmbeddedQuestion(
  rawQ: unknown,
  fileName: string,
  path: string,
  issues: JourneyJsonValidationIssue[],
  lessonTitle: string,
  activityTitle: string
): JourneyEmbeddedQuestion | null {
  if (!isPlainObject(rawQ)) {
    issues.push(makeIssue('error', fileName, path, 'السؤال المدمج (JourneyEmbeddedQuestion) يجب أن يكون كائناً.', lessonTitle, activityTitle));
    return null;
  }
  const qId = checkId(rawQ.id, 'eq', undefined, fileName, path, issues, lessonTitle, activityTitle);
  const kind = String(rawQ.kind || '').trim();
  if (!VALID_EMBEDDED_KINDS.has(kind)) {
    issues.push(
      makeIssue(
        'error',
        fileName,
        `${path}.kind`,
        `نوع السؤال المدمج غير صالح: "${kind}". المسموح: mcq, true_false, fill_blank, image_id.`,
        lessonTitle,
        activityTitle
      )
    );
    return null;
  }
  let ok = Boolean(qId);
  if (!isNonEmptyString(rawQ.prompt)) {
    issues.push(makeIssue('error', fileName, `${path}.prompt`, 'نص السؤال (prompt) مطلوب.', lessonTitle, activityTitle));
    ok = false;
  }
  if (typeof rawQ.explanation !== 'string') {
    issues.push(makeIssue('error', fileName, `${path}.explanation`, 'التفسير (explanation) مطلوب.', lessonTitle, activityTitle));
    ok = false;
  }
  if (typeof rawQ.imageUrl === 'string' && rawQ.imageUrl.trim() && !isSafeImageUrl(rawQ.imageUrl)) {
    issues.push(makeIssue('error', fileName, `${path}.imageUrl`, 'رابط الصورة غير صالح.', lessonTitle, activityTitle));
    ok = false;
  }

  if (kind === 'mcq' || kind === 'image_id') {
    if (kind === 'image_id' && !isNonEmptyString(rawQ.imageUrl)) {
      issues.push(makeIssue('error', fileName, `${path}.imageUrl`, 'سؤال image_id يتطلب imageUrl صالحاً.', lessonTitle, activityTitle));
      ok = false;
    }
    if (!Array.isArray(rawQ.options) || rawQ.options.length < 2 || rawQ.options.some((o) => !isNonEmptyString(o))) {
      issues.push(makeIssue('error', fileName, `${path}.options`, 'يجب توفير خيارين نصيين غير فارغين على الأقل.', lessonTitle, activityTitle));
      ok = false;
    } else if (
      typeof rawQ.correctIndex !== 'number' ||
      !Number.isInteger(rawQ.correctIndex) ||
      rawQ.correctIndex < 0 ||
      rawQ.correctIndex >= rawQ.options.length
    ) {
      issues.push(
        makeIssue(
          'error',
          fileName,
          `${path}.correctIndex`,
          `فهرس الإجابة الصحيحة (correctIndex=${String(rawQ.correctIndex)}) خارج النطاق 0..${rawQ.options.length - 1}.`,
          lessonTitle,
          activityTitle
        )
      );
      ok = false;
    }
  } else if (kind === 'true_false') {
    if (typeof rawQ.correctBoolean !== 'boolean') {
      issues.push(
        makeIssue('error', fileName, `${path}.correctBoolean`, 'سؤال true_false المدمج يتطلب correctBoolean (true/false).', lessonTitle, activityTitle)
      );
      ok = false;
    }
  } else if (kind === 'fill_blank') {
    const fbOk = validateFillBlankItem(
      {
        promptTemplate: rawQ.promptTemplate,
        blanks: rawQ.blanks,
        inputMode: rawQ.inputMode ?? 'type',
        wordBank: rawQ.wordBank,
        explanation: rawQ.explanation ?? '',
        imageUrl: rawQ.imageUrl,
      },
      fileName,
      path,
      issues,
      lessonTitle,
      activityTitle
    );
    if (!fbOk) ok = false;
  }

  if (!ok) return null;

  return stripUndefinedDeep({
    id: qId,
    kind: kind as JourneyEmbeddedQuestion['kind'],
    prompt: String(rawQ.prompt).trim().slice(0, 2000),
    imageUrl: typeof rawQ.imageUrl === 'string' && rawQ.imageUrl.trim() ? rawQ.imageUrl.trim() : undefined,
    imageCaption: typeof rawQ.imageCaption === 'string' ? rawQ.imageCaption.trim().slice(0, 500) : undefined,
    medicalTermEn: typeof rawQ.medicalTermEn === 'string' ? rawQ.medicalTermEn.trim().slice(0, 200) : undefined,
    topicTag: typeof rawQ.topicTag === 'string' ? rawQ.topicTag.trim().slice(0, 180) : undefined,
    sourceLessonId: typeof rawQ.sourceLessonId === 'string' ? rawQ.sourceLessonId.trim().slice(0, 128) : undefined,
    sourceLessonTitle: typeof rawQ.sourceLessonTitle === 'string' ? rawQ.sourceLessonTitle.trim().slice(0, 250) : undefined,
    sourceActivityId: typeof rawQ.sourceActivityId === 'string' ? rawQ.sourceActivityId.trim().slice(0, 128) : undefined,
    sourceActivityType:
      typeof rawQ.sourceActivityType === 'string' && VALID_ACTIVITY_TYPE_SET.has(rawQ.sourceActivityType)
        ? (rawQ.sourceActivityType as JourneyActivityType)
        : undefined,
    options: Array.isArray(rawQ.options) ? rawQ.options.map((o) => String(o).trim()) : undefined,
    correctIndex: typeof rawQ.correctIndex === 'number' ? rawQ.correctIndex : undefined,
    correctBoolean: typeof rawQ.correctBoolean === 'boolean' ? rawQ.correctBoolean : undefined,
    promptTemplate: typeof rawQ.promptTemplate === 'string' ? rawQ.promptTemplate.trim() : undefined,
    blanks: Array.isArray(rawQ.blanks) ? (rawQ.blanks as JourneyEmbeddedQuestion['blanks']) : undefined,
    inputMode: rawQ.inputMode === 'type' || rawQ.inputMode === 'word_bank' ? rawQ.inputMode : undefined,
    wordBank: Array.isArray(rawQ.wordBank) ? rawQ.wordBank.map((w) => String(w).trim()).filter(Boolean) : undefined,
    explanation: String(rawQ.explanation).trim().slice(0, 3000),
  }) as JourneyEmbeddedQuestion;
}

function validateAndNormalizeActivityData(
  type: JourneyActivityType,
  rawData: unknown,
  fileName: string,
  path: string,
  issues: JourneyJsonValidationIssue[],
  lessonTitle: string,
  activityTitle: string
): JourneyActivityData | null {
  if (!isPlainObject(rawData)) {
    issues.push(makeIssue('error', fileName, `${path}.data`, 'حقل data يجب أن يكون كائناً (Object).', lessonTitle, activityTitle));
    return null;
  }

  let ok = true;

  switch (type) {
    case 'reading': {
      if (!Array.isArray(rawData.blocks) || rawData.blocks.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.blocks`, 'نشاط reading يتطلب مصفوفة blocks غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      rawData.blocks.forEach((b, idx) => {
        const bPath = `${path}.data.blocks[${idx}]`;
        if (!isPlainObject(b) || !VALID_READING_KINDS.has(String(b.kind || ''))) {
          issues.push(makeIssue('error', fileName, bPath, 'كتلة reading يجب أن تحتوي على kind صالح (heading|paragraph|callout|list|table|image).', lessonTitle, activityTitle));
          ok = false;
          return;
        }
        if ((b.kind === 'heading' || b.kind === 'paragraph' || b.kind === 'callout') && !isNonEmptyString(b.text)) {
          issues.push(makeIssue('error', fileName, `${bPath}.text`, `كتلة ${b.kind} تتطلب حقل text.`, lessonTitle, activityTitle));
          ok = false;
        }
        if (b.kind === 'list' && (!Array.isArray(b.items) || b.items.length === 0)) {
          issues.push(makeIssue('error', fileName, `${bPath}.items`, 'كتلة list تتطلب مصفوفة items غير فارغة.', lessonTitle, activityTitle));
          ok = false;
        }
        if (b.kind === 'table' && (!Array.isArray(b.tableHeaders) || !Array.isArray(b.tableRows))) {
          issues.push(makeIssue('error', fileName, bPath, 'كتلة table تتطلب tableHeaders و tableRows.', lessonTitle, activityTitle));
          ok = false;
        }
        if (b.kind === 'image') {
          if (!isNonEmptyString(b.imageUrl) || !isSafeImageUrl(b.imageUrl)) {
            issues.push(makeIssue('error', fileName, `${bPath}.imageUrl`, 'كتلة image تتطلب رابط imageUrl صالح (http/https أو data:image آمن).', lessonTitle, activityTitle));
            ok = false;
          }
        }
      });
      return ok ? (stripUndefinedDeep(rawData) as unknown as JourneyActivityData) : null;
    }

    case 'flashcards': {
      if (!Array.isArray(rawData.cards) || rawData.cards.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.cards`, 'نشاط flashcards يتطلب مصفوفة cards غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const cards = rawData.cards.map((c, idx) => {
        const cPath = `${path}.data.cards[${idx}]`;
        if (!isPlainObject(c)) {
          issues.push(makeIssue('error', fileName, cPath, 'البطاقة يجب أن تكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return c;
        }
        const id = checkId(c.id, 'fc', String(idx + 1), fileName, cPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (!isNonEmptyString(c.front) || !isNonEmptyString(c.back)) {
          issues.push(makeIssue('error', fileName, cPath, 'كل بطاقة تتطلب front و back غير فارغين.', lessonTitle, activityTitle));
          ok = false;
        }
        if (typeof c.frontImageUrl === 'string' && c.frontImageUrl.trim() && !isSafeImageUrl(c.frontImageUrl)) {
          issues.push(makeIssue('error', fileName, `${cPath}.frontImageUrl`, 'رابط صورة الواجهة غير صالح.', lessonTitle, activityTitle));
          ok = false;
        }
        if (typeof c.backImageUrl === 'string' && c.backImageUrl.trim() && !isSafeImageUrl(c.backImageUrl)) {
          issues.push(makeIssue('error', fileName, `${cPath}.backImageUrl`, 'رابط صورة الخلفية غير صالح.', lessonTitle, activityTitle));
          ok = false;
        }
        return { ...c, id };
      });
      return ok ? (stripUndefinedDeep({ cards }) as unknown as JourneyActivityData) : null;
    }

    case 'matching': {
      if (!Array.isArray(rawData.pairs) || rawData.pairs.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.pairs`, 'نشاط matching يتطلب مصفوفة pairs غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const pairs = rawData.pairs.map((p, idx) => {
        const pPath = `${path}.data.pairs[${idx}]`;
        if (!isPlainObject(p)) {
          issues.push(makeIssue('error', fileName, pPath, 'كل زوج مطابقة يجب أن يكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return p;
        }
        const id = checkId(p.id, 'mp', String(idx + 1), fileName, pPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (!isNonEmptyString(p.term) || !isNonEmptyString(p.definition)) {
          issues.push(makeIssue('error', fileName, pPath, 'كل زوج مطابقة يتطلب term و definition.', lessonTitle, activityTitle));
          ok = false;
        }
        return { ...p, id };
      });
      return ok
        ? (stripUndefinedDeep({
            pairs,
            categoryLabel: typeof rawData.categoryLabel === 'string' ? rawData.categoryLabel.trim() : undefined,
            allowRetry: typeof rawData.allowRetry === 'boolean' ? rawData.allowRetry : undefined,
          }) as unknown as JourneyActivityData)
        : null;
    }

    case 'diagram_label': {
      if (!isNonEmptyString(rawData.imageUrl) || !isSafeImageUrl(rawData.imageUrl)) {
        issues.push(makeIssue('error', fileName, `${path}.data.imageUrl`, 'نشاط diagram_label يتطلب imageUrl صالحاً (http/https أو data:image آمن).', lessonTitle, activityTitle));
        ok = false;
      }
      if (!Array.isArray(rawData.pins) || rawData.pins.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.pins`, 'نشاط diagram_label يتطلب مصفوفة pins غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const pins = rawData.pins.map((pin, idx) => {
        const pPath = `${path}.data.pins[${idx}]`;
        if (!isPlainObject(pin)) {
          issues.push(makeIssue('error', fileName, pPath, 'الدبوس يجب أن يكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return pin;
        }
        const id = checkId(pin.id, 'pin', String(idx + 1), fileName, pPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (typeof pin.xPercent !== 'number' || pin.xPercent < 0 || pin.xPercent > 100) {
          issues.push(makeIssue('error', fileName, `${pPath}.xPercent`, 'يجب أن يكون xPercent رقماً بين 0 و 100.', lessonTitle, activityTitle));
          ok = false;
        }
        if (typeof pin.yPercent !== 'number' || pin.yPercent < 0 || pin.yPercent > 100) {
          issues.push(makeIssue('error', fileName, `${pPath}.yPercent`, 'يجب أن يكون yPercent رقماً بين 0 و 100.', lessonTitle, activityTitle));
          ok = false;
        }
        if (!isNonEmptyString(pin.label)) {
          issues.push(makeIssue('error', fileName, `${pPath}.label`, 'كل دبوس يتطلب label غير فارغ.', lessonTitle, activityTitle));
          ok = false;
        }
        return { ...pin, id };
      });
      if (rawData.mode !== undefined && rawData.mode !== 'explore' && rawData.mode !== 'quiz') {
        issues.push(makeIssue('error', fileName, `${path}.data.mode`, 'mode يجب أن يكون "explore" أو "quiz".', lessonTitle, activityTitle));
        ok = false;
      }
      return ok ? (stripUndefinedDeep({ ...rawData, pins }) as unknown as JourneyActivityData) : null;
    }

    case 'ordering': {
      if (!Array.isArray(rawData.steps) || rawData.steps.length < 2) {
        issues.push(makeIssue('error', fileName, `${path}.data.steps`, 'نشاط ordering يتطلب خطوتين على الأقل داخل steps.', lessonTitle, activityTitle));
        return null;
      }
      const steps = rawData.steps.map((s, idx) => {
        const sPath = `${path}.data.steps[${idx}]`;
        if (!isPlainObject(s)) {
          issues.push(makeIssue('error', fileName, sPath, 'كل خطوة يجب أن تكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return s;
        }
        const id = checkId(s.id, 'step', String(idx + 1), fileName, sPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (!isNonEmptyString(s.text)) {
          issues.push(makeIssue('error', fileName, `${sPath}.text`, 'نص الخطوة (text) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        return { ...s, id };
      });
      return ok ? (stripUndefinedDeep({ ...rawData, steps }) as unknown as JourneyActivityData) : null;
    }

    case 'true_false': {
      const hasStatements = Array.isArray(rawData.statements) && rawData.statements.length > 0;
      const hasSingle = isNonEmptyString(rawData.statement) && typeof rawData.correctAnswer === 'boolean';
      if (!hasSingle && !hasStatements) {
        issues.push(
          makeIssue(
            'error',
            fileName,
            `${path}.data`,
            'نشاط true_false يتطلب statement + correctAnswer (boolean) أو مصفوفة statements غير فارغة.',
            lessonTitle,
            activityTitle
          )
        );
        return null;
      }
      if (rawData.challengeStyle !== undefined && !VALID_TRUE_FALSE_STYLES.has(String(rawData.challengeStyle))) {
        issues.push(
          makeIssue('error', fileName, `${path}.data.challengeStyle`, 'قيمة challengeStyle غير صالحة.', lessonTitle, activityTitle)
        );
        ok = false;
      }
      if (typeof rawData.imageUrl === 'string' && rawData.imageUrl.trim() && !isSafeImageUrl(rawData.imageUrl)) {
        issues.push(makeIssue('error', fileName, `${path}.data.imageUrl`, 'رابط الصورة غير صالح.', lessonTitle, activityTitle));
        ok = false;
      }
      if (hasSingle && typeof rawData.explanation !== 'string') {
        issues.push(makeIssue('error', fileName, `${path}.data.explanation`, 'حقل explanation مطلوب (نص).', lessonTitle, activityTitle));
        ok = false;
      }
      let statements = rawData.statements;
      if (hasStatements) {
        statements = (rawData.statements as unknown[]).map((st, idx) => {
          const sPath = `${path}.data.statements[${idx}]`;
          if (!isPlainObject(st)) {
            issues.push(makeIssue('error', fileName, sPath, 'عنصر العبارة يجب أن يكون كائناً.', lessonTitle, activityTitle));
            ok = false;
            return st;
          }
          const id = checkId(st.id, 'tf', String(idx + 1), fileName, sPath, issues, lessonTitle, activityTitle);
          if (!id) ok = false;
          if (!isNonEmptyString(st.statement)) {
            issues.push(makeIssue('error', fileName, `${sPath}.statement`, 'نص العبارة (statement) مطلوب.', lessonTitle, activityTitle));
            ok = false;
          }
          if (typeof st.correctAnswer !== 'boolean') {
            issues.push(makeIssue('error', fileName, `${sPath}.correctAnswer`, 'حقل correctAnswer يجب أن يكون true أو false.', lessonTitle, activityTitle));
            ok = false;
          }
          if (typeof st.explanation !== 'string') {
            issues.push(makeIssue('error', fileName, `${sPath}.explanation`, 'حقل explanation مطلوب.', lessonTitle, activityTitle));
            ok = false;
          }
          if (typeof st.imageUrl === 'string' && st.imageUrl.trim() && !isSafeImageUrl(st.imageUrl)) {
            issues.push(makeIssue('error', fileName, `${sPath}.imageUrl`, 'رابط الصورة غير صالح.', lessonTitle, activityTitle));
            ok = false;
          }
          return { ...st, id };
        });
      }
      return ok ? (stripUndefinedDeep({ ...rawData, statements }) as unknown as JourneyActivityData) : null;
    }

    case 'quick_challenge': {
      if (
        typeof rawData.passScorePercent !== 'number' ||
        rawData.passScorePercent < 0 ||
        rawData.passScorePercent > 100
      ) {
        issues.push(makeIssue('error', fileName, `${path}.data.passScorePercent`, 'يجب أن يكون passScorePercent بين 0 و 100.', lessonTitle, activityTitle));
        ok = false;
      }
      if (!Array.isArray(rawData.items) || rawData.items.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.items`, 'نشاط quick_challenge يتطلب مصفوفة items غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const items = rawData.items.map((it, idx) => {
        const iPath = `${path}.data.items[${idx}]`;
        if (!isPlainObject(it)) {
          issues.push(makeIssue('error', fileName, iPath, 'السؤال يجب أن يكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return it;
        }
        const id = checkId(it.id, 'qc', String(idx + 1), fileName, iPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (!isNonEmptyString(it.prompt)) {
          issues.push(makeIssue('error', fileName, `${iPath}.prompt`, 'نص السؤال (prompt) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        if (!Array.isArray(it.options) || it.options.length < 2 || it.options.length > 4 || it.options.some((o) => !isNonEmptyString(o))) {
          issues.push(makeIssue('error', fileName, `${iPath}.options`, 'يجب أن يحتوي options على 2 إلى 4 خيارات نصية غير فارغة.', lessonTitle, activityTitle));
          ok = false;
        } else if (
          typeof it.correctIndex !== 'number' ||
          !Number.isInteger(it.correctIndex) ||
          it.correctIndex < 0 ||
          it.correctIndex >= it.options.length
        ) {
          issues.push(
            makeIssue(
              'error',
              fileName,
              `${iPath}.correctIndex`,
              `فهرس الإجابة الصحيحة (${String(it.correctIndex)}) خارج النطاق 0..${it.options.length - 1}.`,
              lessonTitle,
              activityTitle
            )
          );
          ok = false;
        }
        if (typeof it.explanation !== 'string') {
          issues.push(makeIssue('error', fileName, `${iPath}.explanation`, 'التفسير (explanation) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        return { ...it, id };
      });
      return ok ? (stripUndefinedDeep({ ...rawData, items }) as unknown as JourneyActivityData) : null;
    }

    case 'medical_mcq': {
      if (
        rawData.passScorePercent !== undefined &&
        (typeof rawData.passScorePercent !== 'number' || rawData.passScorePercent < 0 || rawData.passScorePercent > 100)
      ) {
        issues.push(makeIssue('error', fileName, `${path}.data.passScorePercent`, 'يجب أن يكون passScorePercent بين 0 و 100.', lessonTitle, activityTitle));
        ok = false;
      }
      if (!Array.isArray(rawData.items) || rawData.items.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.items`, 'نشاط medical_mcq يتطلب مصفوفة items غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const items = rawData.items.map((it, idx) => {
        const iPath = `${path}.data.items[${idx}]`;
        if (!isPlainObject(it)) {
          issues.push(makeIssue('error', fileName, iPath, 'السؤال يجب أن يكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return it;
        }
        const id = checkId(it.id, 'mcq', String(idx + 1), fileName, iPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (!isNonEmptyString(it.prompt)) {
          issues.push(makeIssue('error', fileName, `${iPath}.prompt`, 'نص السؤال (prompt) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        if (typeof it.imageUrl === 'string' && it.imageUrl.trim() && !isSafeImageUrl(it.imageUrl)) {
          issues.push(makeIssue('error', fileName, `${iPath}.imageUrl`, 'رابط الصورة غير صالح.', lessonTitle, activityTitle));
          ok = false;
        }
        if (!Array.isArray(it.options) || it.options.length < 2 || it.options.length > 6 || it.options.some((o) => !isNonEmptyString(o))) {
          issues.push(makeIssue('error', fileName, `${iPath}.options`, 'يجب أن يحتوي options في medical_mcq على 2 إلى 6 خيارات نصية غير فارغة.', lessonTitle, activityTitle));
          ok = false;
        } else if (
          typeof it.correctIndex !== 'number' ||
          !Number.isInteger(it.correctIndex) ||
          it.correctIndex < 0 ||
          it.correctIndex >= it.options.length
        ) {
          issues.push(
            makeIssue(
              'error',
              fileName,
              `${iPath}.correctIndex`,
              `فهرس الإجابة الصحيحة (${String(it.correctIndex)}) خارج النطاق 0..${it.options.length - 1}.`,
              lessonTitle,
              activityTitle
            )
          );
          ok = false;
        }
        if (typeof it.explanation !== 'string') {
          issues.push(makeIssue('error', fileName, `${iPath}.explanation`, 'التفسير (explanation) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        return { ...it, id };
      });
      return ok ? (stripUndefinedDeep({ ...rawData, items }) as unknown as JourneyActivityData) : null;
    }

    case 'fill_blank': {
      if (!Array.isArray(rawData.items) || rawData.items.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.items`, 'نشاط fill_blank يتطلب مصفوفة items غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const items = rawData.items.map((it, idx) => {
        const iPath = `${path}.data.items[${idx}]`;
        const valid = validateFillBlankItem(it, fileName, iPath, issues, lessonTitle, activityTitle);
        if (!valid) {
          ok = false;
          return it;
        }
        const obj = it as Record<string, unknown>;
        const id = checkId(obj.id, 'fb', String(idx + 1), fileName, iPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        return { ...obj, id };
      });
      return ok ? (stripUndefinedDeep({ items }) as unknown as JourneyActivityData) : null;
    }

    case 'image_identification': {
      if (!Array.isArray(rawData.items) || rawData.items.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.items`, 'نشاط image_identification يتطلب مصفوفة items غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const items = rawData.items.map((it, idx) => {
        const iPath = `${path}.data.items[${idx}]`;
        if (!isPlainObject(it)) {
          issues.push(makeIssue('error', fileName, iPath, 'السؤال يجب أن يكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return it;
        }
        const id = checkId(it.id, 'imgid', String(idx + 1), fileName, iPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (!isNonEmptyString(it.imageUrl) || !isSafeImageUrl(it.imageUrl)) {
          issues.push(makeIssue('error', fileName, `${iPath}.imageUrl`, 'image_identification يتطلب imageUrl صالحاً (http/https أو data:image آمن).', lessonTitle, activityTitle));
          ok = false;
        }
        if (!isNonEmptyString(it.prompt)) {
          issues.push(makeIssue('error', fileName, `${iPath}.prompt`, 'نص السؤال (prompt) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        if (!Array.isArray(it.options) || it.options.length < 2 || it.options.some((o) => !isNonEmptyString(o))) {
          issues.push(makeIssue('error', fileName, `${iPath}.options`, 'يجب توفير خيارين نصيين على الأقل.', lessonTitle, activityTitle));
          ok = false;
        } else if (
          typeof it.correctIndex !== 'number' ||
          !Number.isInteger(it.correctIndex) ||
          it.correctIndex < 0 ||
          it.correctIndex >= it.options.length
        ) {
          issues.push(
            makeIssue(
              'error',
              fileName,
              `${iPath}.correctIndex`,
              `فهرس الإجابة الصحيحة (${String(it.correctIndex)}) خارج النطاق 0..${it.options.length - 1}.`,
              lessonTitle,
              activityTitle
            )
          );
          ok = false;
        }
        if (typeof it.explanation !== 'string') {
          issues.push(makeIssue('error', fileName, `${iPath}.explanation`, 'التفسير (explanation) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        return { ...it, id };
      });
      return ok ? (stripUndefinedDeep({ ...rawData, items }) as unknown as JourneyActivityData) : null;
    }

    case 'timed_challenge': {
      if (typeof rawData.totalSeconds !== 'number' || rawData.totalSeconds <= 0 || rawData.totalSeconds > 7200) {
        issues.push(makeIssue('error', fileName, `${path}.data.totalSeconds`, 'يجب أن يكون totalSeconds رقماً بين 1 و 7200 ثانية.', lessonTitle, activityTitle));
        ok = false;
      }
      if (
        typeof rawData.passScorePercent !== 'number' ||
        rawData.passScorePercent < 0 ||
        rawData.passScorePercent > 100
      ) {
        issues.push(makeIssue('error', fileName, `${path}.data.passScorePercent`, 'يجب أن يكون passScorePercent بين 0 و 100.', lessonTitle, activityTitle));
        ok = false;
      }
      if (!Array.isArray(rawData.items) || rawData.items.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.items`, 'نشاط timed_challenge يتطلب مصفوفة items غير فارغة.', lessonTitle, activityTitle));
        return null;
      }
      const items: JourneyEmbeddedQuestion[] = [];
      rawData.items.forEach((rawQ, idx) => {
        const q = validateEmbeddedQuestion(rawQ, fileName, `${path}.data.items[${idx}]`, issues, lessonTitle, activityTitle);
        if (!q) ok = false;
        else items.push(q);
      });
      return ok ? (stripUndefinedDeep({ ...rawData, items }) as unknown as JourneyActivityData) : null;
    }

    case 'clinical_case': {
      if (!isPlainObject(rawData.patientInfo)) {
        issues.push(makeIssue('error', fileName, `${path}.data.patientInfo`, 'حقل patientInfo مطلوب ككائن.', lessonTitle, activityTitle));
        ok = false;
      }
      for (const reqField of ['chiefComplaint', 'hpi', 'clinicalFindings', 'labResults'] as const) {
        if (typeof rawData[reqField] !== 'string') {
          issues.push(makeIssue('error', fileName, `${path}.data.${reqField}`, `حقل ${reqField} مطلوب (نص).`, lessonTitle, activityTitle));
          ok = false;
        }
      }
      if (Array.isArray(rawData.attachments)) {
        rawData.attachments.forEach((att, idx) => {
          if (!isPlainObject(att) || !isNonEmptyString(att.url) || !isSafeImageUrl(att.url)) {
            issues.push(makeIssue('error', fileName, `${path}.data.attachments[${idx}].url`, 'رابط المرفق غير صالح.', lessonTitle, activityTitle));
            ok = false;
          }
        });
      }
      if (!Array.isArray(rawData.stages) || rawData.stages.length === 0) {
        issues.push(makeIssue('error', fileName, `${path}.data.stages`, 'نشاط clinical_case يتطلب مرحلة واحدة على الأقل داخل stages.', lessonTitle, activityTitle));
        return null;
      }
      const stages = rawData.stages.map((st, idx) => {
        const sPath = `${path}.data.stages[${idx}]`;
        if (!isPlainObject(st)) {
          issues.push(makeIssue('error', fileName, sPath, 'المرحلة يجب أن تكون كائناً.', lessonTitle, activityTitle));
          ok = false;
          return st;
        }
        const id = checkId(st.id, 'stage', String(idx + 1), fileName, sPath, issues, lessonTitle, activityTitle);
        if (!id) ok = false;
        if (!isNonEmptyString(st.title)) {
          issues.push(makeIssue('error', fileName, `${sPath}.title`, 'عنوان المرحلة (title) مطلوب.', lessonTitle, activityTitle));
          ok = false;
        }
        if (st.revealSection !== undefined && !VALID_REVEAL_SECTIONS.has(String(st.revealSection))) {
          issues.push(makeIssue('error', fileName, `${sPath}.revealSection`, 'قيمة revealSection غير صالحة.', lessonTitle, activityTitle));
          ok = false;
        }
        const q = validateEmbeddedQuestion(st.question, fileName, `${sPath}.question`, issues, lessonTitle, activityTitle);
        if (!q) ok = false;
        return { ...st, id, question: q };
      });
      return ok ? (stripUndefinedDeep({ ...rawData, stages }) as unknown as JourneyActivityData) : null;
    }

    case 'mistakes_review': {
      if (!VALID_MISTAKE_SCOPES.has(String(rawData.scope || ''))) {
        issues.push(makeIssue('error', fileName, `${path}.data.scope`, 'حقل scope يجب أن يكون "lesson" أو "part" أو "subject".', lessonTitle, activityTitle));
        return null;
      }
      if (rawData.maxItems !== undefined && (typeof rawData.maxItems !== 'number' || rawData.maxItems < 1 || rawData.maxItems > 100)) {
        issues.push(makeIssue('error', fileName, `${path}.data.maxItems`, 'maxItems يجب أن يكون بين 1 و 100.', lessonTitle, activityTitle));
        ok = false;
      }
      return ok ? (stripUndefinedDeep(rawData) as unknown as JourneyActivityData) : null;
    }

    case 'unit_review': {
      if (!Array.isArray(rawData.sourceLessonIds)) {
        issues.push(makeIssue('error', fileName, `${path}.data.sourceLessonIds`, 'حقل sourceLessonIds يجب أن يكون مصفوفة.', lessonTitle, activityTitle));
        ok = false;
      }
      if (typeof rawData.shuffleQuestions !== 'boolean') {
        issues.push(makeIssue('error', fileName, `${path}.data.shuffleQuestions`, 'حقل shuffleQuestions يجب أن يكون boolean.', lessonTitle, activityTitle));
        ok = false;
      }
      if (
        typeof rawData.passScorePercent !== 'number' ||
        rawData.passScorePercent < 0 ||
        rawData.passScorePercent > 100
      ) {
        issues.push(makeIssue('error', fileName, `${path}.data.passScorePercent`, 'يجب أن يكون passScorePercent بين 0 و 100.', lessonTitle, activityTitle));
        ok = false;
      }
      let extraItems: JourneyEmbeddedQuestion[] | undefined;
      if (rawData.extraItems !== undefined) {
        if (!Array.isArray(rawData.extraItems)) {
          issues.push(makeIssue('error', fileName, `${path}.data.extraItems`, 'extraItems يجب أن يكون مصفوفة.', lessonTitle, activityTitle));
          ok = false;
        } else {
          extraItems = [];
          rawData.extraItems.forEach((rawQ, idx) => {
            const q = validateEmbeddedQuestion(rawQ, fileName, `${path}.data.extraItems[${idx}]`, issues, lessonTitle, activityTitle);
            if (!q) ok = false;
            else extraItems!.push(q);
          });
        }
      }
      return ok ? (stripUndefinedDeep({ ...rawData, extraItems }) as unknown as JourneyActivityData) : null;
    }

    case 'legendary_challenge': {
      if (!Array.isArray(rawData.sourceLessonIds)) {
        issues.push(makeIssue('error', fileName, `${path}.data.sourceLessonIds`, 'حقل sourceLessonIds يجب أن يكون مصفوفة.', lessonTitle, activityTitle));
        ok = false;
      }
      if (
        typeof rawData.passScorePercent !== 'number' ||
        rawData.passScorePercent < 0 ||
        rawData.passScorePercent > 100
      ) {
        issues.push(makeIssue('error', fileName, `${path}.data.passScorePercent`, 'يجب أن يكون passScorePercent بين 0 و 100.', lessonTitle, activityTitle));
        ok = false;
      }
      if (typeof rawData.maxAttempts !== 'number' || !Number.isInteger(rawData.maxAttempts) || rawData.maxAttempts < 1 || rawData.maxAttempts > 50) {
        issues.push(makeIssue('error', fileName, `${path}.data.maxAttempts`, 'maxAttempts يجب أن يكون عدداً صحيحاً بين 1 و 50.', lessonTitle, activityTitle));
        ok = false;
      }
      if (typeof rawData.shuffleQuestions !== 'boolean') {
        issues.push(makeIssue('error', fileName, `${path}.data.shuffleQuestions`, 'حقل shuffleQuestions يجب أن يكون boolean.', lessonTitle, activityTitle));
        ok = false;
      }
      let extraItems: JourneyEmbeddedQuestion[] | undefined;
      if (rawData.extraItems !== undefined) {
        if (!Array.isArray(rawData.extraItems)) {
          issues.push(makeIssue('error', fileName, `${path}.data.extraItems`, 'extraItems يجب أن يكون مصفوفة.', lessonTitle, activityTitle));
          ok = false;
        } else {
          extraItems = [];
          rawData.extraItems.forEach((rawQ, idx) => {
            const q = validateEmbeddedQuestion(rawQ, fileName, `${path}.data.extraItems[${idx}]`, issues, lessonTitle, activityTitle);
            if (!q) ok = false;
            else extraItems!.push(q);
          });
        }
      }
      return ok ? (stripUndefinedDeep({ ...rawData, extraItems }) as unknown as JourneyActivityData) : null;
    }
  }
}

/**
 * Parses and strictly validates one or more JSON files (or pasted JSON text).
 * Primary supported schema:
 *   { schemaVersion, year, subject, parts: [ { ..., lessons: [ { ..., activities: [...] } ] } ] }
 * Also supports flat `{ subjects, parts, lessons }`, `lessons[]` array, or single lesson/part/subject.
 */
export function parseAndValidateJourneyFiles(
  files: JourneyJsonRawFile[],
  context: JourneyJsonImportContext = {}
): JourneyJsonParsedBundle {
  const issues: JourneyJsonValidationIssue[] = [];
  const subjects: JourneySubject[] = [];
  const parts: JourneyPart[] = [];
  const lessons: JourneyLesson[] = [];
  const fileSummaries: JourneyJsonFileSummary[] = [];
  const activityTypeCounts: Partial<Record<JourneyActivityType, number>> = {};

  const seenSubjectIds = new Set<string>();
  const seenPartIds = new Set<string>();
  const seenLessonIds = new Set<string>();
  const existingSubjectSet = new Set(context.existingSubjectIds || EXISTING_YEAR1_SUBJECT_IDS);
  const now = new Date().toISOString();
  let totalActivities = 0;

  if (files.length === 0) {
    issues.push(makeIssue('error', 'المدخلات', '$', 'لم يتم تحديد أي ملف أو نص JSON.'));
    return { subjects, parts, lessons, files: fileSummaries, totalActivities, activityTypeCounts, issues };
  }

  // If user chose to create a brand-new subject manually in UI, register it once
  let manualSubjectId: string | undefined;
  if (context.newSubjectOverride) {
    const ns = context.newSubjectOverride;
    const nameAr = ns.nameAr.trim();
    const nameEn = ns.nameEn.trim();
    if (!nameAr || !nameEn) {
      issues.push(makeIssue('error', 'المادة الجديدة', 'subject', 'يرجى إدخال اسم المادة الجديدة بالعربية والإنجليزية.'));
    } else if (!context.defaultYearId || !SAFE_ID_REGEX.test(context.defaultYearId)) {
      issues.push(makeIssue('error', 'المادة الجديدة', 'yearId', 'يرجى اختيار السنة الدراسية للمادة الجديدة.'));
    } else {
      manualSubjectId =
        ns.id && SAFE_ID_REGEX.test(ns.id) ? ns.id : buildSafeJourneyId('subj', nameEn || nameAr);
      seenSubjectIds.add(manualSubjectId);
      subjects.push({
        id: manualSubjectId,
        yearId: context.defaultYearId,
        nameAr: nameAr.slice(0, 200),
        nameEn: nameEn.slice(0, 200),
        description: (ns.description || '').trim().slice(0, 2000),
        coverImage: '',
        icon: (ns.icon || 'book').trim().slice(0, 80) || 'book',
        order: 1,
        status: 'draft',
        partsCount: 0,
        lessonsCount: 0,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  const processSubject = (
    raw: Record<string, unknown>,
    fileName: string,
    path: string,
    fallbackYearId: string,
    orderFallback: number
  ): string => {
    const nameAr = typeof raw.nameAr === 'string' ? raw.nameAr.trim() : '';
    const nameEn = typeof raw.nameEn === 'string' ? raw.nameEn.trim() : '';
    const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';

    // Allow referencing an existing subject by ID even if nameAr/nameEn omitted
    if (rawId && existingSubjectSet.has(rawId) && (!nameAr || !nameEn)) {
      if (!SAFE_ID_REGEX.test(rawId)) {
        issues.push(makeIssue('error', fileName, `${path}.id`, `معرّف المادة "${rawId}" غير صالح.`));
        return '';
      }
      return rawId;
    }

    if (!nameAr || nameAr.length > 200) {
      issues.push(makeIssue('error', fileName, `${path}.nameAr`, 'اسم المادة بالعربية (nameAr) مطلوب وبحد أقصى 200 حرف.'));
      return '';
    }
    if (!nameEn || nameEn.length > 200) {
      issues.push(makeIssue('error', fileName, `${path}.nameEn`, 'اسم المادة بالإنجليزية (nameEn) مطلوب وبحد أقصى 200 حرف.'));
      return '';
    }
    const yearId =
      typeof raw.yearId === 'string' && raw.yearId.trim() ? raw.yearId.trim() : fallbackYearId;
    if (!yearId || !SAFE_ID_REGEX.test(yearId)) {
      issues.push(makeIssue('error', fileName, `${path}.yearId`, 'yearId مفقود أو غير صالح (مثل year-1).'));
      return '';
    }

    const id = checkId(raw.id, 'subj', nameEn || nameAr, fileName, path, issues);
    if (!id) return '';

    if (seenSubjectIds.has(id)) {
      // Allow multiple files to reference the exact same subject without duplicating
      if (existingSubjectSet.has(id) || files.length > 1) {
        return id;
      }
      issues.push(makeIssue('error', fileName, `${path}.id`, `معرّف المادة مكرر: ${id}`));
      return '';
    }

    const description = typeof raw.description === 'string' ? raw.description.trim() : '';
    if (description.length > 2000) {
      issues.push(makeIssue('error', fileName, `${path}.description`, 'وصف المادة يتجاوز 2000 حرف.'));
      return '';
    }
    const coverImage = typeof raw.coverImage === 'string' ? raw.coverImage.trim() : '';
    if (coverImage && !isSafeImageUrl(coverImage)) {
      issues.push(makeIssue('error', fileName, `${path}.coverImage`, 'رابط صورة غلاف المادة غير صالح أو يتجاوز 350,000 حرف.'));
      return '';
    }
    const order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : orderFallback;
    if (order < 0 || order > 1000) {
      issues.push(makeIssue('error', fileName, `${path}.order`, 'ترتيب المادة (order) يجب أن يكون بين 0 و 1000.'));
      return '';
    }

    seenSubjectIds.add(id);
    subjects.push({
      id,
      yearId,
      nameAr,
      nameEn,
      description,
      coverImage,
      icon: typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim().slice(0, 80) : 'book',
      order,
      status: 'draft', // Always forced to draft on import
      partsCount: 0,
      lessonsCount: 0,
      createdAt: normalizeIsoDate(raw.createdAt, now),
      updatedAt: normalizeIsoDate(raw.updatedAt, now),
    });

    if (existingSubjectSet.has(id)) {
      issues.push(
        makeIssue('warning', fileName, `${path}.id`, `المادة "${id}" موجودة مسبقاً وسيتم تخطي إنشائها وإضافة الوحدات/الدروس الجديدة إليها كمسودات.`)
      );
    }

    return id;
  };

  const processLesson = (
    raw: unknown,
    fileName: string,
    path: string,
    fallbackYearId: string,
    fallbackSubjectId: string,
    fallbackPartId: string,
    orderFallback: number
  ): { ok: boolean; activitiesAdded: number } => {
    if (!isPlainObject(raw)) {
      issues.push(makeIssue('error', fileName, path, 'الدرس يجب أن يكون كائناً (Object).'));
      return { ok: false, activitiesAdded: 0 };
    }
    const titleAr = typeof raw.titleAr === 'string' ? raw.titleAr.trim() : '';
    const lessonLabel = titleAr || `درس #${orderFallback}`;
    if (!titleAr || titleAr.length > 250) {
      issues.push(makeIssue('error', fileName, `${path}.titleAr`, 'عنوان الدرس بالعربية (titleAr) مطلوب وبحد أقصى 250 حرف.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }
    const titleEn = typeof raw.titleEn === 'string' ? raw.titleEn.trim() : '';
    if (titleEn.length > 250) {
      issues.push(makeIssue('error', fileName, `${path}.titleEn`, 'عنوان الدرس بالإنجليزية يتجاوز 250 حرف.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }
    const summary = typeof raw.summary === 'string' ? raw.summary.trim() : '';
    if (summary.length > 2000) {
      issues.push(makeIssue('error', fileName, `${path}.summary`, 'ملخص الدرس (summary) يتجاوز 2000 حرف.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }

    const yearId =
      typeof raw.yearId === 'string' && raw.yearId.trim() ? raw.yearId.trim() : fallbackYearId;
    const subjectId =
      context.overrideSubjectId ||
      manualSubjectId ||
      (typeof raw.subjectId === 'string' && raw.subjectId.trim() ? raw.subjectId.trim() : fallbackSubjectId);
    const partId =
      typeof raw.partId === 'string' && raw.partId.trim() ? raw.partId.trim() : fallbackPartId;

    if (!yearId || !SAFE_ID_REGEX.test(yearId)) {
      issues.push(makeIssue('error', fileName, `${path}.yearId`, 'yearId مفقود أو غير صالح.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }
    if (!subjectId || !SAFE_ID_REGEX.test(subjectId)) {
      issues.push(makeIssue('error', fileName, `${path}.subjectId`, 'subjectId مفقود أو غير صالح.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }
    if (!partId || !SAFE_ID_REGEX.test(partId)) {
      issues.push(makeIssue('error', fileName, `${path}.partId`, 'partId مفقود أو غير صالح.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }

    const id = checkId(raw.id, 'lesson', titleEn || titleAr, fileName, path, issues, lessonLabel);
    if (!id) return { ok: false, activitiesAdded: 0 };
    if (seenLessonIds.has(id)) {
      issues.push(makeIssue('error', fileName, `${path}.id`, `معرّف الدرس مكرر: ${id}`, lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }

    // Strict firestore.rules numeric limits
    const xpReward = raw.xpReward !== undefined ? raw.xpReward : raw.isFinalChallenge ? 40 : 20;
    if (typeof xpReward !== 'number' || !Number.isInteger(xpReward) || xpReward < 0 || xpReward > 500) {
      issues.push(
        makeIssue('error', fileName, `${path}.xpReward`, `قيمة xpReward (${String(xpReward)}) يجب أن تكون عدداً صحيحاً من 0 إلى 500.`, lessonLabel)
      );
      return { ok: false, activitiesAdded: 0 };
    }

    const estimatedMinutes = raw.estimatedMinutes !== undefined ? raw.estimatedMinutes : raw.isFinalChallenge ? 7 : 5;
    if (
      typeof estimatedMinutes !== 'number' ||
      !Number.isInteger(estimatedMinutes) ||
      estimatedMinutes < 1 ||
      estimatedMinutes > 180
    ) {
      issues.push(
        makeIssue(
          'error',
          fileName,
          `${path}.estimatedMinutes`,
          `قيمة estimatedMinutes (${String(estimatedMinutes)}) يجب أن تكون عدداً صحيحاً من 1 إلى 180.`,
          lessonLabel
        )
      );
      return { ok: false, activitiesAdded: 0 };
    }

    const order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : orderFallback;
    if (order < 0 || order > 1000) {
      issues.push(makeIssue('error', fileName, `${path}.order`, 'ترتيب الدرس (order) يجب أن يكون بين 0 و 1000.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }

    let references: string[] = [];
    if (raw.references !== undefined) {
      if (!Array.isArray(raw.references)) {
        issues.push(makeIssue('error', fileName, `${path}.references`, 'حقل references يجب أن يكون مصفوفة نصوص.', lessonLabel));
        return { ok: false, activitiesAdded: 0 };
      }
      if (raw.references.length > MAX_REFERENCES_PER_LESSON) {
        issues.push(
          makeIssue(
            'error',
            fileName,
            `${path}.references`,
            `عدد المراجع (${raw.references.length}) يتجاوز الحد الأقصى المسموح (${MAX_REFERENCES_PER_LESSON}).`,
            lessonLabel
          )
        );
        return { ok: false, activitiesAdded: 0 };
      }
      references = raw.references
        .filter((r): r is string => typeof r === 'string')
        .map((r) => r.trim())
        .filter(Boolean);
    }

    if (!Array.isArray(raw.activities)) {
      issues.push(makeIssue('error', fileName, `${path}.activities`, 'حقل activities يجب أن يكون مصفوفة.', lessonLabel));
      return { ok: false, activitiesAdded: 0 };
    }
    if (raw.activities.length > MAX_ACTIVITIES_PER_LESSON) {
      issues.push(
        makeIssue(
          'error',
          fileName,
          `${path}.activities`,
          `عدد الأنشطة (${raw.activities.length}) يتجاوز الحد الأقصى في القواعد (${MAX_ACTIVITIES_PER_LESSON} نشاطاً للدرس).`,
          lessonLabel
        )
      );
      return { ok: false, activitiesAdded: 0 };
    }

    const activities: JourneyActivity[] = [];
    const seenActIds = new Set<string>();
    let activitiesValid = true;

    raw.activities.forEach((rawAct, aIdx) => {
      const aPath = `${path}.activities[${aIdx}]`;
      if (!isPlainObject(rawAct)) {
        issues.push(makeIssue('error', fileName, aPath, 'النشاط يجب أن يكون كائناً.', lessonLabel, `نشاط #${aIdx + 1}`));
        activitiesValid = false;
        return;
      }
      const actTitle = typeof rawAct.title === 'string' && rawAct.title.trim() ? rawAct.title.trim() : `نشاط #${aIdx + 1}`;
      const typeStr = String(rawAct.type || '').trim();
      if (!VALID_ACTIVITY_TYPE_SET.has(typeStr)) {
        issues.push(
          makeIssue(
            'error',
            fileName,
            `${aPath}.type`,
            `نوع النشاط غير مدعوم: "${typeStr}".`,
            lessonLabel,
            actTitle
          )
        );
        activitiesValid = false;
        return;
      }
      const actType = typeStr as JourneyActivityType;
      const actId = checkId(rawAct.id, `${id}-a${aIdx + 1}`, undefined, fileName, aPath, issues, lessonLabel, actTitle);
      if (!actId) {
        activitiesValid = false;
        return;
      }
      if (seenActIds.has(actId)) {
        issues.push(
          makeIssue('error', fileName, `${aPath}.id`, `معرّف النشاط مكرر داخل الدرس: ${actId}`, lessonLabel, actTitle)
        );
        activitiesValid = false;
        return;
      }
      seenActIds.add(actId);

      const validatedData = validateAndNormalizeActivityData(
        actType,
        rawAct.data,
        fileName,
        aPath,
        issues,
        lessonLabel,
        actTitle
      );
      if (!validatedData) {
        activitiesValid = false;
        return;
      }

      const normalizedAct: JourneyActivity = stripUndefinedDeep({
        id: actId,
        type: actType,
        title: actTitle.slice(0, 250),
        instructions: typeof rawAct.instructions === 'string' ? rawAct.instructions.trim().slice(0, 1000) : undefined,
        order: aIdx + 1,
        xpReward:
          typeof rawAct.xpReward === 'number' && Number.isFinite(rawAct.xpReward)
            ? Math.max(0, Math.min(200, Math.round(rawAct.xpReward)))
            : undefined,
        status: rawAct.status === 'draft' || rawAct.status === 'published' ? rawAct.status : undefined,
        data: validatedData,
      }) as JourneyActivity;

      activities.push(normalizedAct);
      activityTypeCounts[actType] = (activityTypeCounts[actType] || 0) + 1;
    });

    if (!activitiesValid) return { ok: false, activitiesAdded: 0 };

    const lessonObj: JourneyLesson = {
      id,
      yearId,
      subjectId,
      partId,
      titleAr,
      titleEn,
      summary,
      order,
      isFinalChallenge: Boolean(raw.isFinalChallenge),
      status: 'draft', // Always forced to draft
      xpReward,
      estimatedMinutes,
      requirePreviousLesson: raw.requirePreviousLesson !== false,
      previousLessonId: '',
      previousPartFinalLessonId: '',
      activities,
      references,
      isDemo: false,
      createdAt: normalizeIsoDate(raw.createdAt, now),
      updatedAt: normalizeIsoDate(raw.updatedAt, now),
    };

    const docSize = byteLength(lessonObj);
    if (docSize >= FIRESTORE_DOC_MAX_BYTES) {
      issues.push(
        makeIssue(
          'error',
          fileName,
          path,
          `حجم وثيقة الدرس (${Math.round(docSize / 1024)} KB) يتجاوز حد Firestore الأقصى (1 MB). قسّم الأنشطة أو استخدم روابط صور خارجية.`,
          lessonLabel
        )
      );
      return { ok: false, activitiesAdded: 0 };
    }
    if (docSize >= LESSON_DOC_WARN_BYTES) {
      issues.push(
        makeIssue(
          'warning',
          fileName,
          path,
          `حجم وثيقة الدرس مرتفع (${Math.round(docSize / 1024)} KB من أصل 1024 KB).`,
          lessonLabel
        )
      );
    }

    seenLessonIds.add(id);
    lessons.push(lessonObj);
    totalActivities += activities.length;
    return { ok: true, activitiesAdded: activities.length };
  };

  const processPart = (
    raw: unknown,
    fileName: string,
    path: string,
    fallbackYearId: string,
    fallbackSubjectId: string,
    orderFallback: number
  ): { ok: boolean; lessonsAdded: number; activitiesAdded: number } => {
    if (!isPlainObject(raw)) {
      issues.push(makeIssue('error', fileName, path, 'الوحدة (part) يجب أن تكون كائناً.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }
    const titleAr = typeof raw.titleAr === 'string' ? raw.titleAr.trim() : '';
    if (!titleAr || titleAr.length > 240) {
      issues.push(makeIssue('error', fileName, `${path}.titleAr`, 'عنوان الوحدة بالعربية (titleAr) مطلوب وبحد أقصى 240 حرف.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }
    const titleEn = typeof raw.titleEn === 'string' ? raw.titleEn.trim() : '';
    if (titleEn.length > 240) {
      issues.push(makeIssue('error', fileName, `${path}.titleEn`, 'عنوان الوحدة بالإنجليزية يتجاوز 240 حرف.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }
    const description = typeof raw.description === 'string' ? raw.description.trim() : '';
    if (description.length > 2000) {
      issues.push(makeIssue('error', fileName, `${path}.description`, 'وصف الوحدة يتجاوز 2000 حرف.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }
    const yearId =
      typeof raw.yearId === 'string' && raw.yearId.trim() ? raw.yearId.trim() : fallbackYearId;
    const subjectId =
      context.overrideSubjectId ||
      manualSubjectId ||
      (typeof raw.subjectId === 'string' && raw.subjectId.trim() ? raw.subjectId.trim() : fallbackSubjectId);
    if (!yearId || !SAFE_ID_REGEX.test(yearId)) {
      issues.push(makeIssue('error', fileName, `${path}.yearId`, 'yearId مفقود أو غير صالح.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }
    if (!subjectId || !SAFE_ID_REGEX.test(subjectId)) {
      issues.push(makeIssue('error', fileName, `${path}.subjectId`, 'subjectId مفقود أو غير صالح.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }

    const id = checkId(raw.id, 'part', titleEn || titleAr, fileName, path, issues);
    if (!id) return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    if (seenPartIds.has(id)) {
      issues.push(makeIssue('error', fileName, `${path}.id`, `معرّف الوحدة مكرر: ${id}`));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }

    const xpBonus = raw.xpBonus !== undefined ? raw.xpBonus : 30;
    if (typeof xpBonus !== 'number' || !Number.isInteger(xpBonus) || xpBonus < 0 || xpBonus > 500) {
      issues.push(
        makeIssue('error', fileName, `${path}.xpBonus`, `قيمة xpBonus (${String(xpBonus)}) يجب أن تكون عدداً صحيحاً من 0 إلى 500.`)
      );
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }
    const order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : orderFallback;
    if (order < 0 || order > 1000) {
      issues.push(makeIssue('error', fileName, `${path}.order`, 'ترتيب الوحدة (order) يجب أن يكون بين 0 و 1000.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }
    const coverImage = typeof raw.coverImage === 'string' ? raw.coverImage.trim() : '';
    if (coverImage && !isSafeImageUrl(coverImage)) {
      issues.push(makeIssue('error', fileName, `${path}.coverImage`, 'رابط صورة غلاف الوحدة غير صالح.'));
      return { ok: false, lessonsAdded: 0, activitiesAdded: 0 };
    }

    seenPartIds.add(id);
    parts.push({
      id,
      yearId,
      subjectId,
      titleAr,
      titleEn,
      description,
      coverImage,
      order,
      status: 'draft', // Always forced to draft
      xpBonus,
      requirePreviousPart: raw.requirePreviousPart !== false,
      createdAt: normalizeIsoDate(raw.createdAt, now),
      updatedAt: normalizeIsoDate(raw.updatedAt, now),
    });

    // Nested lessons inside part.lessons[]
    let lessonsAdded = 0;
    let activitiesAdded = 0;
    if (raw.lessons !== undefined) {
      if (!Array.isArray(raw.lessons)) {
        issues.push(makeIssue('error', fileName, `${path}.lessons`, 'حقل lessons داخل الوحدة يجب أن يكون مصفوفة.'));
      } else {
        raw.lessons.forEach((rawLes, lIdx) => {
          const res = processLesson(
            rawLes,
            fileName,
            `${path}.lessons[${lIdx}]`,
            yearId,
            subjectId,
            id,
            lIdx + 1
          );
          if (res.ok) {
            lessonsAdded += 1;
            activitiesAdded += res.activitiesAdded;
          }
        });
      }
    }

    return { ok: true, lessonsAdded, activitiesAdded };
  };

  // Process each file
  for (const file of files) {
    const fileName = file.fileName || 'input.json';
    const startIssuesCount = issues.length;
    let fParts = 0;
    let fLessons = 0;
    let fActivities = 0;
    let schemaVersion: number | undefined;
    let detectedFormat: JourneyJsonFileSummary['detectedFormat'] = 'hierarchical';

    let parsed: unknown;
    try {
      parsed = JSON.parse(file.rawText);
    } catch (err) {
      issues.push(
        makeIssue(
          'error',
          fileName,
          '$',
          `صيغة JSON غير صالحة: ${err instanceof Error ? err.message : 'خطأ في التحليل'}.`
        )
      );
      fileSummaries.push({
        fileName,
        detectedFormat,
        partsCount: 0,
        lessonsCount: 0,
        activitiesCount: 0,
        errorsCount: 1,
        warningsCount: 0,
      });
      continue;
    }

    if (Array.isArray(parsed)) {
      detectedFormat = 'lessons_array';
      const fallbackYearId = context.defaultYearId || '';
      const fallbackSubjectId = context.overrideSubjectId || manualSubjectId || context.defaultSubjectId || '';
      const fallbackPartId = context.defaultPartId || '';
      parsed.forEach((item, idx) => {
        const res = processLesson(item, fileName, `$[${idx}]`, fallbackYearId, fallbackSubjectId, fallbackPartId, idx + 1);
        if (res.ok) {
          fLessons += 1;
          fActivities += res.activitiesAdded;
        }
      });
    } else if (isPlainObject(parsed)) {
      if (parsed.schemaVersion !== undefined) {
        if (parsed.schemaVersion !== SUPPORTED_JOURNEY_JSON_SCHEMA_VERSION) {
          issues.push(
            makeIssue(
              'error',
              fileName,
              '$.schemaVersion',
              `إصدار المخطط (${String(parsed.schemaVersion)}) غير مدعوم. الإصدار المدعوم هو ${SUPPORTED_JOURNEY_JSON_SCHEMA_VERSION}.`
            )
          );
        } else {
          schemaVersion = parsed.schemaVersion as number;
        }
      }

      // Resolve yearId from `year` field or context
      let fileYearId = context.defaultYearId || '';
      if (typeof parsed.year === 'string' && parsed.year.trim()) {
        fileYearId = context.defaultYearId || parsed.year.trim();
      } else if (isPlainObject(parsed.year)) {
        const yId = typeof parsed.year.id === 'string' ? parsed.year.id.trim() : '';
        if (yId && !context.defaultYearId) fileYearId = yId;
      }

      // Resolve subject from `subject` (hierarchical) or `subjects` (bundle)
      let fileSubjectId = context.overrideSubjectId || manualSubjectId || context.defaultSubjectId || '';
      if ('subject' in parsed && isPlainObject(parsed.subject)) {
        detectedFormat = 'hierarchical';
        if (!context.overrideSubjectId && !manualSubjectId) {
          fileSubjectId = processSubject(parsed.subject, fileName, '$.subject', fileYearId, 1);
        }
      } else if ('subjects' in parsed && Array.isArray(parsed.subjects)) {
        detectedFormat = 'bundle';
        if (!context.overrideSubjectId && !manualSubjectId) {
          parsed.subjects.forEach((s, idx) => {
            if (isPlainObject(s)) {
              const sid = processSubject(s, fileName, `$.subjects[${idx}]`, fileYearId, idx + 1);
              if (!fileSubjectId && sid) fileSubjectId = sid;
            } else {
              issues.push(makeIssue('error', fileName, `$.subjects[${idx}]`, 'المادة يجب أن تكون كائناً.'));
            }
          });
        }
      } else if ('activities' in parsed && 'titleAr' in parsed) {
        detectedFormat = 'single_lesson';
        const res = processLesson(parsed, fileName, '$', fileYearId, fileSubjectId, context.defaultPartId || '', 1);
        if (res.ok) {
          fLessons += 1;
          fActivities += res.activitiesAdded;
        }
      } else if ('xpBonus' in parsed && 'titleAr' in parsed) {
        detectedFormat = 'single_part';
        const res = processPart(parsed, fileName, '$', fileYearId, fileSubjectId, 1);
        if (res.ok) {
          fParts += 1;
          fLessons += res.lessonsAdded;
          fActivities += res.activitiesAdded;
        }
      } else if ('nameAr' in parsed && 'nameEn' in parsed) {
        detectedFormat = 'single_subject';
        if (!context.overrideSubjectId && !manualSubjectId) {
          processSubject(parsed, fileName, '$', fileYearId, 1);
        }
      }

      if ('parts' in parsed && parsed.parts !== undefined) {
        if (!Array.isArray(parsed.parts)) {
          issues.push(makeIssue('error', fileName, '$.parts', 'حقل parts يجب أن يكون مصفوفة.'));
        } else {
          if (parsed.parts.length > MAX_IMPORT_PARTS) {
            issues.push(makeIssue('error', fileName, '$.parts', `عدد الوحدات يتجاوز الحد الأقصى (${MAX_IMPORT_PARTS}).`));
          } else {
            parsed.parts.forEach((p, idx) => {
              const res = processPart(p, fileName, `$.parts[${idx}]`, fileYearId, fileSubjectId, idx + 1);
              if (res.ok) {
                fParts += 1;
                fLessons += res.lessonsAdded;
                fActivities += res.activitiesAdded;
              }
            });
          }
        }
      }

      // Optional top-level lessons[] (bundle format)
      if ('lessons' in parsed && parsed.lessons !== undefined) {
        if (!Array.isArray(parsed.lessons)) {
          issues.push(makeIssue('error', fileName, '$.lessons', 'حقل lessons يجب أن يكون مصفوفة.'));
        } else if (parsed.lessons.length > MAX_IMPORT_LESSONS) {
          issues.push(makeIssue('error', fileName, '$.lessons', `عدد الدروس يتجاوز الحد الأقصى (${MAX_IMPORT_LESSONS}).`));
        } else {
          parsed.lessons.forEach((l, idx) => {
            const res = processLesson(
              l,
              fileName,
              `$.lessons[${idx}]`,
              fileYearId,
              fileSubjectId,
              context.defaultPartId || '',
              idx + 1
            );
            if (res.ok) {
              fLessons += 1;
              fActivities += res.activitiesAdded;
            }
          });
        }
      }
    } else {
      issues.push(makeIssue('error', fileName, '$', 'يجب أن يكون جذر JSON كائناً أو مصفوفة.'));
    }

    const fileIssues = issues.slice(startIssuesCount);
    fileSummaries.push({
      fileName,
      detectedFormat,
      schemaVersion,
      partsCount: fParts,
      lessonsCount: fLessons,
      activitiesCount: fActivities,
      errorsCount: fileIssues.filter((i) => i.level === 'error').length,
      warningsCount: fileIssues.filter((i) => i.level === 'warning').length,
    });
  }

  if (subjects.length > MAX_IMPORT_SUBJECTS) {
    issues.push(makeIssue('error', 'الدفعة الكلية', '$.subjects', `إجمالي المواد يتجاوز ${MAX_IMPORT_SUBJECTS}.`));
  }
  if (parts.length > MAX_IMPORT_PARTS) {
    issues.push(makeIssue('error', 'الدفعة الكلية', '$.parts', `إجمالي الوحدات يتجاوز ${MAX_IMPORT_PARTS}.`));
  }
  if (lessons.length > MAX_IMPORT_LESSONS) {
    issues.push(makeIssue('error', 'الدفعة الكلية', '$.lessons', `إجمالي الدروس يتجاوز ${MAX_IMPORT_LESSONS}.`));
  }

  if (
    subjects.length === 0 &&
    parts.length === 0 &&
    lessons.length === 0 &&
    !issues.some((i) => i.level === 'error')
  ) {
    issues.push(makeIssue('error', 'الدفعة الكلية', '$', 'لم يتم العثور على أي مواد أو وحدات أو دروس للاستيراد.'));
  }

  return {
    subjects,
    parts,
    lessons,
    files: fileSummaries,
    totalActivities,
    activityTypeCounts,
    issues,
  };
}

interface PendingWriteOp {
  kind: 'subject' | 'part' | 'lesson';
  id: string;
  label: string;
  collectionName: string;
  payload: Record<string, unknown>;
  approxBytes: number;
}

/**
 * Safely imports a validated bundle using chunked Firestore writeBatches.
 * - Verifies admin auth (`AdminAuthService.isAuthenticated()`) before writing.
 * - Forces `status = 'draft'` on EVERY record (zero auto-publish).
 * - Checks `getDoc()` before every write and ALWAYS skips existing IDs (never overwrites/deletes).
 * - Safe to re-run after any failure (idempotent skip-existing).
 * - Calls `JourneyService.syncSubjectCountsAndPrerequisites(subjectId)` for every touched subject.
 */
export async function importJourneyJsonBundle(
  bundle: JourneyJsonParsedBundle,
  options: JourneyJsonImportOptions = {}
): Promise<JourneyJsonImportResult> {
  const onProgress = options.onProgress;

  const result: JourneyJsonImportResult = {
    createdSubjects: 0,
    skippedSubjects: 0,
    failedSubjects: 0,
    createdParts: 0,
    skippedParts: 0,
    failedParts: 0,
    createdLessons: 0,
    skippedLessons: 0,
    failedLessons: 0,
    syncedSubjects: 0,
    totalCreated: 0,
    totalSkipped: 0,
    totalFailed: 0,
    errors: [],
  };

  // Client-side admin guard (Firestore rules also strictly enforce isAdmin())
  const isAdmin = await AdminAuthService.isAuthenticated();
  if (!isAdmin) {
    result.errors.push({
      kind: 'year',
      id: 'admin-auth',
      label: 'صلاحيات المشرف',
      message: 'ميزة استيراد JSON متاحة فقط لحساب المشرف الموثّق (isAdmin).',
    });
    result.totalFailed = 1;
    return result;
  }

  const neededYearIds = Array.from(
    new Set([
      ...bundle.subjects.map((s) => s.yearId),
      ...bundle.parts.map((p) => p.yearId),
      ...bundle.lessons.map((l) => l.yearId),
    ])
  ).filter((y) => /^year-[1-6]$/.test(y));

  const touchedSubjectIds = Array.from(
    new Set([
      ...bundle.subjects.map((s) => s.id),
      ...bundle.parts.map((p) => p.subjectId),
      ...bundle.lessons.map((l) => l.subjectId),
    ])
  );

  const totalChecks =
    bundle.subjects.length + bundle.parts.length + bundle.lessons.length + touchedSubjectIds.length;
  let processed = 0;

  const emit = (phaseLabel: string) => {
    const percent = totalChecks > 0 ? Math.min(100, Math.round((processed / totalChecks) * 100)) : 100;
    onProgress?.({ current: processed, total: totalChecks, percent, phaseLabel });
  };

  const recordErr = (kind: JourneyImportError['kind'], id: string, label: string, err: unknown, fallback: string) => {
    if (kind === 'subject') result.failedSubjects += 1;
    if (kind === 'part') result.failedParts += 1;
    if (kind === 'lesson') result.failedLessons += 1;
    result.errors.push({ kind, id, label, message: mapJourneyErrorAr(err, fallback) });
  };

  // Ensure academic years exist
  if (neededYearIds.length > 0) {
    emit('جاري التحقق من السنوات الدراسية...');
    try {
      const checks = await Promise.all(
        neededYearIds.map((yId) => getDoc(doc(db, JOURNEY_COLLECTIONS.years, yId)))
      );
      if (checks.some((snap) => !snap.exists())) {
        await JourneyService.initializeSixAcademicYears('published');
      }
    } catch (err) {
      recordErr('year', 'years-check', 'السنوات الدراسية', err, 'تعذر التحقق من السنوات الدراسية.');
    }
  }

  // Helper to commit a list of write ops in safe resumable batches
  const commitOpsInBatches = async (ops: PendingWriteOp[], phaseTitle: string) => {
    let chunk: PendingWriteOp[] = [];
    let chunkBytes = 0;

    const flush = async () => {
      if (chunk.length === 0) return;
      const batch = writeBatch(db);
      for (const op of chunk) {
        batch.set(doc(db, op.collectionName, op.id), op.payload);
      }
      try {
        await batch.commit();
        for (const op of chunk) {
          if (op.kind === 'subject') result.createdSubjects += 1;
          if (op.kind === 'part') result.createdParts += 1;
          if (op.kind === 'lesson') result.createdLessons += 1;
        }
      } catch (err) {
        for (const op of chunk) {
          recordErr(op.kind, op.id, op.label, err, `فشل حفظ دفعة ${phaseTitle}. يمكنك إعادة الاستيراد بأمان.`);
        }
      } finally {
        chunk = [];
        chunkBytes = 0;
      }
    };

    for (const op of ops) {
      if (chunk.length >= WRITE_BATCH_MAX_OPS || chunkBytes + op.approxBytes > WRITE_BATCH_MAX_BYTES) {
        emit(`جاري حفظ دفعة ${phaseTitle}...`);
        await flush();
      }
      chunk.push(op);
      chunkBytes += op.approxBytes;
    }
    if (chunk.length > 0) {
      emit(`جاري حفظ دفعة ${phaseTitle}...`);
      await flush();
    }
  };

  const now = new Date().toISOString();

  // 1) Subjects: check existence, skip existing, draft-only batch write
  const subjectOps: PendingWriteOp[] = [];
  for (const subj of bundle.subjects) {
    processed += 1;
    emit(`فحص المادة: ${subj.nameAr}`);
    try {
      const snap = await getDoc(doc(db, JOURNEY_COLLECTIONS.subjects, subj.id));
      if (snap.exists()) {
        result.skippedSubjects += 1;
        continue;
      }
      const payload = stripUndefinedDeep({
        id: subj.id,
        yearId: subj.yearId,
        nameAr: subj.nameAr,
        nameEn: subj.nameEn,
        description: subj.description || '',
        coverImage: subj.coverImage || '',
        icon: subj.icon || 'book',
        order: subj.order,
        status: 'draft' as const,
        partsCount: 0,
        lessonsCount: 0,
        createdAt: subj.createdAt || now,
        updatedAt: now,
      });
      subjectOps.push({
        kind: 'subject',
        id: subj.id,
        label: subj.nameAr,
        collectionName: JOURNEY_COLLECTIONS.subjects,
        payload,
        approxBytes: byteLength(payload),
      });
    } catch (err) {
      recordErr('subject', subj.id, subj.nameAr, err, 'تعذر فحص وجود المادة.');
    }
  }
  await commitOpsInBatches(subjectOps, 'المواد');

  // 2) Parts: check existence, skip existing, draft-only batch write
  const partOps: PendingWriteOp[] = [];
  for (const part of bundle.parts) {
    processed += 1;
    emit(`فحص الوحدة: ${part.titleAr}`);
    try {
      const snap = await getDoc(doc(db, JOURNEY_COLLECTIONS.parts, part.id));
      if (snap.exists()) {
        result.skippedParts += 1;
        continue;
      }
      const payload = stripUndefinedDeep({
        id: part.id,
        yearId: part.yearId,
        subjectId: part.subjectId,
        titleAr: part.titleAr,
        titleEn: part.titleEn || '',
        description: part.description || '',
        coverImage: part.coverImage || '',
        order: part.order,
        status: 'draft' as const,
        xpBonus: Math.max(0, Math.min(500, Math.round(part.xpBonus ?? 30))),
        requirePreviousPart: part.requirePreviousPart !== false,
        createdAt: part.createdAt || now,
        updatedAt: now,
      });
      partOps.push({
        kind: 'part',
        id: part.id,
        label: part.titleAr,
        collectionName: JOURNEY_COLLECTIONS.parts,
        payload,
        approxBytes: byteLength(payload),
      });
    } catch (err) {
      recordErr('part', part.id, part.titleAr, err, 'تعذر فحص وجود الوحدة.');
    }
  }
  await commitOpsInBatches(partOps, 'الوحدات');

  // 3) Lessons: check existence, skip existing, draft-only batch write
  const lessonOps: PendingWriteOp[] = [];
  for (const lesson of bundle.lessons) {
    processed += 1;
    emit(`فحص الدرس: ${lesson.titleAr}`);
    try {
      const snap = await getDoc(doc(db, JOURNEY_COLLECTIONS.lessons, lesson.id));
      if (snap.exists()) {
        result.skippedLessons += 1;
        continue;
      }
      const payload = stripUndefinedDeep({
        id: lesson.id,
        yearId: lesson.yearId,
        subjectId: lesson.subjectId,
        partId: lesson.partId,
        titleAr: lesson.titleAr,
        titleEn: lesson.titleEn || '',
        summary: lesson.summary || '',
        order: lesson.order,
        isFinalChallenge: Boolean(lesson.isFinalChallenge),
        status: 'draft' as const,
        xpReward: Math.max(0, Math.min(500, Math.round(lesson.xpReward ?? 20))),
        estimatedMinutes: Math.max(1, Math.min(180, Math.round(lesson.estimatedMinutes ?? 5))),
        requirePreviousLesson: lesson.requirePreviousLesson !== false,
        previousLessonId: '',
        previousPartFinalLessonId: '',
        activities: lesson.activities.map((a, idx) => ({ ...a, order: idx + 1 })),
        references: (lesson.references || []).slice(0, MAX_REFERENCES_PER_LESSON),
        isDemo: false,
        createdAt: lesson.createdAt || now,
        updatedAt: now,
      });
      lessonOps.push({
        kind: 'lesson',
        id: lesson.id,
        label: lesson.titleAr,
        collectionName: JOURNEY_COLLECTIONS.lessons,
        payload,
        approxBytes: byteLength(payload),
      });
    } catch (err) {
      recordErr('lesson', lesson.id, lesson.titleAr, err, 'تعذر فحص وجود الدرس.');
    }
  }
  await commitOpsInBatches(lessonOps, 'الدروس');

  // 4) Sync counts and sequential prerequisites for every touched subject
  for (const subjectId of touchedSubjectIds) {
    processed += 1;
    emit(`مزامنة العدادات والمتطلبات: ${subjectId}`);
    try {
      const subjSnap = await getDoc(doc(db, JOURNEY_COLLECTIONS.subjects, subjectId));
      if (!subjSnap.exists()) continue;
      await JourneyService.syncSubjectCountsAndPrerequisites(subjectId);
      result.syncedSubjects += 1;
    } catch (err) {
      recordErr('sync', subjectId, subjectId, err, 'تعذر مزامنة عدادات ومتطلبات المادة.');
    }
  }

  result.totalCreated = result.createdSubjects + result.createdParts + result.createdLessons;
  result.totalSkipped = result.skippedSubjects + result.skippedParts + result.skippedLessons;
  result.totalFailed = result.failedSubjects + result.failedParts + result.failedLessons + result.errors.filter((e) => e.kind === 'year' || e.kind === 'sync').length;

  JourneyService.clearCaches();
  emit('اكتملت عملية الاستيراد.');
  return result;
}
