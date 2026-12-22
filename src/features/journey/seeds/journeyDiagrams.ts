import {
  JourneyActivity,
  JourneyDiagramLabelActivityData,
  JourneyDiagramPin,
  JourneyFlashcardItem,
  JourneyLesson,
  JourneyMatchingPair,
  JourneyOrderingStep,
  JourneyPart,
  JourneyQuickChallengeItem,
  JourneyReadingBlock,
  JourneySubject,
} from '../../../types/journey';

/**
 * Verified open-licensed Wikimedia Commons medical diagram URLs
 * fetched via Wikimedia Commons API (`action=query&prop=imageinfo`).
 * Use canonical upload.wikimedia.org URLs without query parameters.
 */
export const VERIFIED_MEDICAL_DIAGRAMS = {
  // Anatomy — Embryology & General
  blastocyst: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Blastocyst_English.svg/960px-Blastocyst_English.svg.png',
  humanSkeleton: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Human_skeleton_front_en.svg/960px-Human_skeleton_front_en.svg.png',

  // Anatomy — Upper Limb
  upperLimbBones: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Human_arm_bones_diagram.svg/960px-Human_arm_bones_diagram.svg.png',
  brachialPlexus: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Brachial_plexus_2.svg/960px-Brachial_plexus_2.svg.png',

  // Anatomy — Thorax, Lower Limb, Abdomen, Pelvis, Head & Neck, Neuro
  thoracicCage: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Gray112.png',
  heartDiagram: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Diagram_of_the_human_heart.svg/960px-Diagram_of_the_human_heart.svg.png',
  femur: 'https://upload.wikimedia.org/wikipedia/commons/2/2b/Gray244.png',
  pelvis: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Gray241.png',
  skull: 'https://upload.wikimedia.org/wikipedia/commons/2/2c/Gray188.png',
  pancreas: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Illu_pancrease.jpg',
  neuron: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Complete_neuron_cell_diagram_en.svg/960px-Complete_neuron_cell_diagram_en.svg.png',

  // Physiology
  cellMembrane: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Cell_membrane_detailed_diagram_en.svg/960px-Cell_membrane_detailed_diagram_en.svg.png',
  actionPotential: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Action_potential.svg/960px-Action_potential.svg.png',
  sarcomere: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Sarcomere.svg/960px-Sarcomere.svg.png',
  hematopoiesis: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Hematopoiesis_simple.svg/960px-Hematopoiesis_simple.svg.png',
  respiratory: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Respiratory_system_complete_en.svg/960px-Respiratory_system_complete_en.svg.png',
  alveolus: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Alveolus_diagram.svg/960px-Alveolus_diagram.svg.png',
  lungVolumes: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Lungvolumes_Updated.png/960px-Lungvolumes_Updated.png',
  ecg: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/SinusRhythmLabels.svg/960px-SinusRhythmLabels.svg.png',
  digestive: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Digestive_system_diagram_en.svg/960px-Digestive_system_diagram_en.svg.png',
  nephron: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Kidney_Nephron.png',
  endocrine: 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Illu_endocrine_system_New.png',

  // Biochemistry
  aminoAcid: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/AminoAcidball.svg/960px-AminoAcidball.svg.png',
  enzymeFit: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Induced_fit_diagram.svg/960px-Induced_fit_diagram.svg.png',
  glycolysis: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Glycolysis.svg/960px-Glycolysis.svg.png',
  krebs: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Citric_acid_cycle_with_aconitate_2.svg/960px-Citric_acid_cycle_with_aconitate_2.svg.png',
  etc: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Electron_transport_chain.svg/960px-Electron_transport_chain.svg.png',
  dna: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/DNA_chemical_structure.svg/960px-DNA_chemical_structure.svg.png',
  antibody: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Immunoglobulin_basic_unit.svg/960px-Immunoglobulin_basic_unit.svg.png',
} as const;

export interface JourneySeedBundle {
  subjects: JourneySubject[];
  parts: JourneyPart[];
  lessons: JourneyLesson[];
}

export const SEED_TIMESTAMP = '2026-12-22T04:30:00.000Z';

// ---------- Clean Authoring Helpers ----------

export function makeSubject(params: {
  id: string;
  yearId: string;
  nameAr: string;
  nameEn: string;
  description: string;
  order: number;
  icon?: string;
}): JourneySubject {
  return {
    id: params.id,
    yearId: params.yearId,
    nameAr: params.nameAr,
    nameEn: params.nameEn,
    description: params.description,
    coverImage: '',
    icon: params.icon || 'book',
    order: params.order,
    status: 'draft', // Always draft by default
    partsCount: 0,
    lessonsCount: 0,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  };
}

export function makePart(params: {
  id: string;
  yearId: string;
  subjectId: string;
  titleAr: string;
  titleEn: string;
  description: string;
  order: number;
  xpBonus?: number;
  requirePreviousPart?: boolean;
}): JourneyPart {
  return {
    id: params.id,
    yearId: params.yearId,
    subjectId: params.subjectId,
    titleAr: params.titleAr,
    titleEn: params.titleEn,
    description: params.description,
    coverImage: '',
    order: params.order,
    status: 'draft', // Always draft by default
    xpBonus: params.xpBonus ?? 35,
    requirePreviousPart: params.requirePreviousPart ?? true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  };
}

export function makeLesson(params: {
  id: string;
  yearId: string;
  subjectId: string;
  partId: string;
  titleAr: string;
  titleEn: string;
  summary: string;
  order: number;
  isFinalChallenge?: boolean;
  xpReward?: number;
  estimatedMinutes?: number;
  activities: JourneyActivity[];
  references: string[];
}): JourneyLesson {
  return {
    id: params.id,
    yearId: params.yearId,
    subjectId: params.subjectId,
    partId: params.partId,
    titleAr: params.titleAr,
    titleEn: params.titleEn,
    summary: params.summary,
    order: params.order,
    isFinalChallenge: Boolean(params.isFinalChallenge),
    status: 'draft', // Always draft by default
    xpReward: params.xpReward ?? (params.isFinalChallenge ? 40 : 20),
    estimatedMinutes: params.estimatedMinutes ?? (params.isFinalChallenge ? 7 : 6),
    requirePreviousLesson: true,
    previousLessonId: '',
    previousPartFinalLessonId: '',
    activities: params.activities.map((a, idx) => ({ ...a, order: idx + 1 })),
    references: params.references,
    isDemo: false,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  };
}

export function actReading(
  id: string,
  title: string,
  blocks: JourneyReadingBlock[],
  instructions?: string
): JourneyActivity {
  return {
    id,
    type: 'reading',
    title,
    instructions: instructions || 'اقرأ الشرح الطبي بعناية وركّز على المصطلحات الأساسية والملاحظات المميزة.',
    order: 1,
    data: { blocks },
  };
}

export function actFlashcards(
  id: string,
  title: string,
  cards: Array<[string, string, string?]>
): JourneyActivity {
  const mapped: JourneyFlashcardItem[] = cards.map(([front, back, hint], idx) => ({
    id: `${id}-c${idx + 1}`,
    front,
    back,
    hint: hint || '',
  }));
  return {
    id,
    type: 'flashcards',
    title,
    instructions: 'اقلب كل بطاقة لمراجعة المصطلح الطبي وتعريفه أو وظيفته الأساسية.',
    order: 1,
    data: { cards: mapped },
  };
}

export function actMatching(
  id: string,
  title: string,
  pairs: Array<[string, string]>
): JourneyActivity {
  const mapped: JourneyMatchingPair[] = pairs.map(([term, definition], idx) => ({
    id: `${id}-p${idx + 1}`,
    term,
    definition,
  }));
  return {
    id,
    type: 'matching',
    title,
    instructions: 'طابق كل مصطلح أو تركيب في العمود الأول مع الوصف أو الوظيفة الصحيحة.',
    order: 1,
    data: { pairs: mapped },
  };
}

export function actDiagram(
  id: string,
  title: string,
  imageUrl: string,
  altText: string,
  pins: Array<{ x: number; y: number; label: string; explanation: string }>
): JourneyActivity {
  const mappedPins: JourneyDiagramPin[] = pins.map((p, idx) => ({
    id: `${id}-pin${idx + 1}`,
    xPercent: p.x,
    yPercent: p.y,
    label: p.label,
    explanation: p.explanation,
  }));
  const data: JourneyDiagramLabelActivityData = {
    imageUrl,
    altText,
    pins: mappedPins,
  };
  return {
    id,
    type: 'diagram_label',
    title,
    instructions: 'اضغط على كل نقطة مرقّمة في الرسم التوضيحي للتعرّف على اسم الجزء وأهميته.',
    order: 1,
    data,
  };
}

export function actOrdering(
  id: string,
  title: string,
  prompt: string,
  steps: string[],
  explanation: string
): JourneyActivity {
  const mappedSteps: JourneyOrderingStep[] = steps.map((text, idx) => ({
    id: `${id}-s${idx + 1}`,
    text,
  }));
  return {
    id,
    type: 'ordering',
    title,
    instructions: 'رتّب الخطوات في تسلسلها العلمي الصحيح من البداية إلى النهاية.',
    order: 1,
    data: { prompt, steps: mappedSteps, explanation },
  };
}

export function actTrueFalse(
  id: string,
  title: string,
  statement: string,
  correctAnswer: boolean,
  explanation: string
): JourneyActivity {
  return {
    id,
    type: 'true_false',
    title,
    instructions: 'حدّد ما إذا كانت العبارة العلمية صحيحة أم خاطئة ثم اقرأ التفسير.',
    order: 1,
    data: { statement, correctAnswer, explanation },
  };
}

export function actQuiz(
  id: string,
  title: string,
  items: Array<{
    prompt: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  }>,
  passScorePercent = 70
): JourneyActivity {
  const mappedItems: JourneyQuickChallengeItem[] = items.map((q, idx) => ({
    id: `${id}-q${idx + 1}`,
    ...q,
  }));
  return {
    id,
    type: 'quick_challenge',
    title,
    instructions: 'اختر الإجابة الأدق لكل سؤال؛ يظهر التفسير الكامل بعد التحقق.',
    order: 1,
    data: { passScorePercent, items: mappedItems },
  };
}
