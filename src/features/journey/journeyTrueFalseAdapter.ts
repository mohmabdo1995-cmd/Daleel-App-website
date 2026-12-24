import {
  JourneyActivity,
  JourneyDiagramLabelActivityData,
  JourneyFlashcardsActivityData,
  JourneyLesson,
  JourneyMatchingActivityData,
  JourneyOrderingActivityData,
  JourneyQuickChallengeActivityData,
  JourneyReadingActivityData,
  JourneyTrueFalseActivityData,
  JourneyTrueFalseStyle,
} from '../../types/journey';

export interface TrueFalseChallenge {
  id: string;
  sourceActivityId: string;
  style: JourneyTrueFalseStyle;
  instructionAr: string;
  statement: string;
  context?: string;
  medicalTermEn?: string;
  imageUrl?: string;
  imageCaption?: string;
  correctAnswer: boolean;
  explanation: string;
  isFinalChallenge: boolean;
}

export const TF_STYLE_INSTRUCTIONS: Record<JourneyTrueFalseStyle, string> = {
  statement: 'هل هذه العبارة الطبية صحيحة؟',
  spot_error: 'تحقق: هل تحتوي هذه العبارة على خطأ علمي؟',
  clinical: 'حالة سريرية: هل الاستنتاج التالي صحيح؟',
  diagram: 'تأمل الرسم التوضيحي ثم قيّم العبارة',
  concept: 'تحقق من دقة المفهوم العلمي التالي',
  final: 'التحدي النهائي: هل العبارة التالية صحيحة؟',
};

/**
 * Notice how `spot_error` phrasing could confuse learners if worded negatively.
 * We always keep the user-facing question strictly positive ("صحيحة" = statement is true,
 * "خطأ" = statement is false) so the binary mental model stays 100% consistent!
 */
export const TF_STYLE_DISPLAY_HEADING: Record<JourneyTrueFalseStyle, string> = {
  statement: 'هل هذه العبارة صحيحة؟',
  spot_error: 'قيّم صحة المعلومة التالية',
  clinical: 'حالة سريرية: هل الاستنتاج صحيح؟',
  diagram: 'تأمل الرسم ثم حدّد: صح أم خطأ؟',
  concept: 'تحقق من صحة هذا المفهوم',
  final: 'تحدٍ شامل: صح أم خطأ؟',
};

const CLINICAL_KEYWORDS = /مريض|حالة|يشتكي|ألم|سريري|تشخيص|عرض|فحص|patient|presents|clinical|symptom|syndrome|fracture|injury|lesion/i;
const ENGLISH_TERM_RE = /\(([A-Za-z][A-Za-z0-9\s\-/,'+]{2,})\)/;

function detectStyleFromText(
  text: string,
  fallback: JourneyTrueFalseStyle,
  isFinalChallenge: boolean
): JourneyTrueFalseStyle {
  if (isFinalChallenge) return 'final';
  if (CLINICAL_KEYWORDS.test(text)) return 'clinical';
  return fallback;
}

function extractEnglishTerm(text: string): string | undefined {
  const m = text.match(ENGLISH_TERM_RE);
  return m?.[1]?.trim();
}

function cleanText(raw?: string): string {
  return (raw || '').replace(/\s+/g, ' ').trim();
}

/**
 * Deterministically converts any existing JourneyLesson (including legacy 7-type
 * activities in Firestore) into a rich, varied sequence of binary True/False
 * challenges without deleting, altering, or fabricating medical data.
 */
export function buildTrueFalseChallengesFromLesson(lesson: JourneyLesson): TrueFalseChallenge[] {
  const activities = [...(lesson.activities || [])].sort((a, b) => a.order - b.order);
  const challenges: TrueFalseChallenge[] = [];
  const isFinal = Boolean(lesson.isFinalChallenge);

  for (const activity of activities) {
    const converted = convertActivityToTrueFalse(activity, isFinal);
    challenges.push(...converted);
  }

  return challenges;
}

function convertActivityToTrueFalse(
  activity: JourneyActivity,
  isFinalChallenge: boolean
): TrueFalseChallenge[] {
  const out: TrueFalseChallenge[] = [];

  switch (activity.type) {
    case 'true_false': {
      const data = activity.data as JourneyTrueFalseActivityData;
      const statement = cleanText(data?.statement);
      if (!statement) return out;
      const explicitStyle = data?.challengeStyle;
      const hasImage = Boolean(data?.imageUrl);
      const style: JourneyTrueFalseStyle =
        explicitStyle ||
        (hasImage
          ? 'diagram'
          : detectStyleFromText(
              `${activity.title} ${data.context || ''} ${statement}`,
              data.correctAnswer ? 'statement' : 'spot_error',
              isFinalChallenge
            ));

      out.push({
        id: `${activity.id}-tf-0`,
        sourceActivityId: activity.id,
        style,
        instructionAr: TF_STYLE_DISPLAY_HEADING[style],
        statement,
        context: cleanText(data.context) || undefined,
        medicalTermEn: cleanText(data.medicalTermEn) || extractEnglishTerm(statement),
        imageUrl: data.imageUrl || undefined,
        imageCaption: cleanText(data.imageCaption) || undefined,
        correctAnswer: Boolean(data.correctAnswer),
        explanation:
          cleanText(data.explanation) ||
          (data.correctAnswer
            ? 'هذه العبارة صحيحة علمياً.'
            : 'هذه العبارة غير دقيقة علمياً — راجع المفهوم الصحيح.'),
        isFinalChallenge,
      });
      return out;
    }

    case 'quick_challenge': {
      const data = activity.data as JourneyQuickChallengeActivityData;
      const items = Array.isArray(data?.items) ? data.items : [];
      items.forEach((item, idx) => {
        const prompt = cleanText(item.prompt);
        const options = Array.isArray(item.options) ? item.options.map(cleanText) : [];
        const correctOpt = options[item.correctIndex];
        if (!prompt || !correctOpt) return;

        // Alternate between presenting the real answer (TRUE) and a real wrong distractor (FALSE)
        const wrongIndices = options
          .map((opt, i) => (opt && i !== item.correctIndex ? i : -1))
          .filter((i) => i >= 0);

        const makeTrue = idx % 2 === 0 || wrongIndices.length === 0;
        const chosenOpt = makeTrue
          ? correctOpt
          : options[wrongIndices[idx % wrongIndices.length]];

        const style = detectStyleFromText(
          `${activity.title} ${prompt}`,
          makeTrue ? 'statement' : 'spot_error',
          isFinalChallenge
        );

        const cleanPrompt = prompt.replace(/[؟?]+$/, '').trim();
        const statement = `${cleanPrompt} — الإجابة الصحيحة هي: «${chosenOpt}».`;
        const baseExpl = cleanText(item.explanation);
        const explanation = makeTrue
          ? baseExpl || `صحيح! الإجابة الدقيقة هي: «${correctOpt}».`
          : `الإجابة الصحيحة هي: «${correctOpt}».${baseExpl ? ` ${baseExpl}` : ''}`;

        out.push({
          id: `${activity.id}-qc-${idx}`,
          sourceActivityId: activity.id,
          style,
          instructionAr: TF_STYLE_DISPLAY_HEADING[style],
          statement,
          medicalTermEn: extractEnglishTerm(prompt) || extractEnglishTerm(chosenOpt),
          correctAnswer: makeTrue,
          explanation,
          isFinalChallenge,
        });
      });
      return out;
    }

    case 'diagram_label': {
      const data = activity.data as JourneyDiagramLabelActivityData;
      const pins = Array.isArray(data?.pins) ? data.pins : [];
      if (!data?.imageUrl || pins.length === 0) return out;

      // Pick up to 3 varied pins per diagram so lessons stay punchy & mobile-friendly
      const selectedPins = pins.slice(0, 3);
      selectedPins.forEach((pin, idx) => {
        const label = cleanText(pin.label);
        const expl = cleanText(pin.explanation);
        if (!label) return;

        // Alternate true pin verification vs swapped distractor explanation (when >=2 pins have explanations)
        const otherWithExpl = pins.find((p, j) => j !== idx && cleanText(p.explanation));
        const makeTrue = idx % 2 === 0 || !otherWithExpl;

        const targetExplanation = makeTrue
          ? expl || `التركيب «${label}» هو جزء أساسي يظهر في هذا الرسم التوضيحي.`
          : cleanText(otherWithExpl?.explanation);

        const statement = expl || !makeTrue
          ? `في هذا الرسم: التركيب «${label}» يتميّز بالآتي — ${targetExplanation}`
          : `يوضّح هذا الرسم التركيب التشريحي/العلمي: «${label}».`;

        out.push({
          id: `${activity.id}-dg-${idx}`,
          sourceActivityId: activity.id,
          style: 'diagram',
          instructionAr: TF_STYLE_DISPLAY_HEADING.diagram,
          statement,
          context: cleanText(activity.title) || undefined,
          medicalTermEn: extractEnglishTerm(label),
          imageUrl: data.imageUrl,
          imageCaption: cleanText(data.altText) || cleanText(activity.title),
          correctAnswer: makeTrue,
          explanation: makeTrue
            ? expl || `صحيح! «${label}» جزء أساسي موضح في الرسم.`
            : `هذا الوصف يخصّ «${cleanText(otherWithExpl?.label)}»، وليس «${label}».${expl ? ` الصحيح عن «${label}»: ${expl}` : ''}`,
          isFinalChallenge,
        });
      });
      return out;
    }

    case 'matching': {
      const data = activity.data as JourneyMatchingActivityData;
      const pairs = Array.isArray(data?.pairs) ? data.pairs : [];
      // Convert up to 4 pairs for balanced pacing
      const chosen = pairs.slice(0, 4);
      chosen.forEach((pair, idx) => {
        const term = cleanText(pair.term);
        const def = cleanText(pair.definition);
        if (!term || !def) return;

        const other = pairs.length > 1 ? pairs[(idx + 1) % pairs.length] : null;
        const makeTrue = idx % 2 === 0 || !other;
        const shownDef = makeTrue ? def : cleanText(other!.definition);

        out.push({
          id: `${activity.id}-mt-${idx}`,
          sourceActivityId: activity.id,
          style: isFinalChallenge ? 'final' : 'concept',
          instructionAr: TF_STYLE_DISPLAY_HEADING[isFinalChallenge ? 'final' : 'concept'],
          statement: `المصطلح «${term}» يعني أو يرتبط بـ: ${shownDef}`,
          context: cleanText(activity.title) || undefined,
          medicalTermEn: extractEnglishTerm(term),
          correctAnswer: makeTrue,
          explanation: makeTrue
            ? `صحيح! «${term}» مرتبط مباشرة بـ: ${def}`
            : `غير صحيح — التعريف الصحيح لـ «${term}» هو: ${def}`,
          isFinalChallenge,
        });
      });
      return out;
    }

    case 'ordering': {
      const data = activity.data as JourneyOrderingActivityData;
      const steps = Array.isArray(data?.steps) ? data.steps.map((s) => cleanText(s.text)).filter(Boolean) : [];
      if (steps.length < 2) return out;

      const fullSeq = steps.map((s, i) => `${i + 1}. ${s}`).join(' ← ');
      const prompt = cleanText(data.prompt) || cleanText(activity.title);

      // Statement 1 (True): correct sequence step 0 comes before step 1
      out.push({
        id: `${activity.id}-ord-0`,
        sourceActivityId: activity.id,
        style: isFinalChallenge ? 'final' : 'concept',
        instructionAr: TF_STYLE_DISPLAY_HEADING[isFinalChallenge ? 'final' : 'concept'],
        statement: `في تسلسل «${prompt}»: تحدث خطوة «${steps[0]}» قبل خطوة «${steps[1]}».`,
        correctAnswer: true,
        explanation: `${cleanText(data.explanation) ? `${cleanText(data.explanation)} — ` : ''}الترتيب الصحيح: ${fullSeq}`,
        isFinalChallenge,
      });

      // Statement 2 (False): reversed sequence if >= 3 steps
      if (steps.length >= 3) {
        out.push({
          id: `${activity.id}-ord-1`,
          sourceActivityId: activity.id,
          style: isFinalChallenge ? 'final' : 'spot_error',
          instructionAr: TF_STYLE_DISPLAY_HEADING[isFinalChallenge ? 'final' : 'spot_error'],
          statement: `في تسلسل «${prompt}»: تأتي خطوة «${steps[steps.length - 1]}» قبل خطوة «${steps[0]}».`,
          correctAnswer: false,
          explanation: `غير صحيح — الترتيب الصحيح يبدأ بـ «${steps[0]}» وينتهي بـ «${steps[steps.length - 1]}».${cleanText(data.explanation) ? ` ${cleanText(data.explanation)}` : ''}`,
          isFinalChallenge,
        });
      }
      return out;
    }

    case 'flashcards': {
      const data = activity.data as JourneyFlashcardsActivityData;
      const cards = Array.isArray(data?.cards) ? data.cards : [];
      const chosen = cards.slice(0, 4);
      chosen.forEach((card, idx) => {
        const front = cleanText(card.front);
        const back = cleanText(card.back);
        if (!front || !back) return;

        const other = cards.length > 1 ? cards[(idx + 1) % cards.length] : null;
        const makeTrue = idx % 2 === 0 || !other;
        const shownBack = makeTrue ? back : cleanText(other!.back);

        out.push({
          id: `${activity.id}-fc-${idx}`,
          sourceActivityId: activity.id,
          style: isFinalChallenge ? 'final' : 'concept',
          instructionAr: TF_STYLE_DISPLAY_HEADING[isFinalChallenge ? 'final' : 'concept'],
          statement: `«${front}»: ${shownBack}`,
          context: cleanText(card.hint) || cleanText(activity.title) || undefined,
          medicalTermEn: extractEnglishTerm(front),
          correctAnswer: makeTrue,
          explanation: makeTrue
            ? `أحسنت! ${front}: ${back}`
            : `التفسير الصحيح لـ «${front}» هو: ${back}`,
          isFinalChallenge,
        });
      });
      return out;
    }

    case 'reading': {
      const data = activity.data as JourneyReadingActivityData;
      const blocks = Array.isArray(data?.blocks) ? data.blocks : [];
      // Pick the most distilled high-yield callout, paragraph, or image block as a
      // truthful concept verification card without inventing false statements.
      const imageBlock = blocks.find((b) => b.kind === 'image' && b.imageUrl);
      const calloutBlock = blocks.find((b) => b.kind === 'callout' && cleanText(b.text));
      const paraBlock = blocks.find((b) => b.kind === 'paragraph' && cleanText(b.text));
      const listBlock = blocks.find((b) => b.kind === 'list' && Array.isArray(b.items) && b.items.length > 0);

      const coreText =
        cleanText(calloutBlock?.text) ||
        cleanText(paraBlock?.text) ||
        (listBlock ? listBlock.items!.slice(0, 3).map(cleanText).filter(Boolean).join(' • ') : '');

      if (!coreText && !imageBlock) return out;

      const style: JourneyTrueFalseStyle = isFinalChallenge
        ? 'final'
        : imageBlock
        ? 'diagram'
        : 'concept';

      out.push({
        id: `${activity.id}-rd-0`,
        sourceActivityId: activity.id,
        style,
        instructionAr: 'اقرأ المعلومة الطبية التالية ثم تحقق منها',
        statement:
          coreText ||
          cleanText(imageBlock?.caption) ||
          cleanText(activity.title),
        context: cleanText(activity.title) || undefined,
        medicalTermEn: extractEnglishTerm(coreText || activity.title),
        imageUrl: imageBlock?.imageUrl || undefined,
        imageCaption: cleanText(imageBlock?.caption) || undefined,
        correctAnswer: true,
        explanation: 'معلومة موثّقة من الدرس — أحسنت بتأكيدها وحفظها.',
        isFinalChallenge,
      });
      return out;
    }

    default:
      return out;
  }
}

/**
 * Generates an encouraging random Arabic success heading matching Duolingo's "عمل جيد!"
 */
const SUCCESS_PHRASES = ['عمل جيد!', 'ممتاز!', 'أحسنت!', 'رائع جداً!', 'إجابة دقيقة!'];
export function pickSuccessPhrase(seedIndex: number): string {
  return SUCCESS_PHRASES[Math.abs(seedIndex) % SUCCESS_PHRASES.length];
}
