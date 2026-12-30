export type JourneyPublishStatus = 'draft' | 'published';

export type JourneyActivityType =
  | 'reading'
  | 'flashcards'
  | 'matching'
  | 'diagram_label'
  | 'ordering'
  | 'true_false'
  | 'quick_challenge'
  | 'medical_mcq'
  | 'fill_blank'
  | 'image_identification'
  | 'timed_challenge'
  | 'clinical_case'
  | 'mistakes_review'
  | 'unit_review'
  | 'legendary_challenge';

export type JourneyNodeState = 'completed' | 'current' | 'locked';

export interface JourneyAcademicYear {
  id: string; // e.g., 'year-1' .. 'year-6'
  yearNumber: number; // 1..6
  nameAr: string;
  nameEn: string;
  description?: string;
  order: number;
  status: JourneyPublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JourneySubject {
  id: string;
  yearId: string;
  nameAr: string;
  nameEn: string;
  description: string;
  coverImage?: string;
  icon?: string;
  order: number;
  status: JourneyPublishStatus;
  partsCount?: number;
  lessonsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface JourneyPart {
  id: string;
  yearId: string;
  subjectId: string;
  titleAr: string;
  titleEn?: string;
  description: string;
  coverImage?: string;
  order: number;
  status: JourneyPublishStatus;
  xpBonus: number;
  requirePreviousPart: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------- Activity Content Schemas ----------

export interface JourneyReadingBlock {
  kind: 'heading' | 'paragraph' | 'callout' | 'list' | 'table' | 'image';
  text?: string;
  items?: string[];
  tableHeaders?: string[];
  tableRows?: string[][];
  imageUrl?: string;
  caption?: string;
}

export interface JourneyReadingActivityData {
  blocks: JourneyReadingBlock[];
  references?: string[];
}

export interface JourneyFlashcardItem {
  id: string;
  front: string;
  back: string;
  hint?: string;
  frontImageUrl?: string;
  backImageUrl?: string;
}

export interface JourneyFlashcardsActivityData {
  cards: JourneyFlashcardItem[];
}

export interface JourneyMatchingPair {
  id: string;
  term: string;
  definition: string;
}

export interface JourneyMatchingActivityData {
  pairs: JourneyMatchingPair[];
  categoryLabel?: string;
  allowRetry?: boolean;
}

export interface JourneyDiagramPin {
  id: string;
  xPercent: number; // 0..100
  yPercent: number; // 0..100
  label: string;
  explanation?: string;
}

export interface JourneyDiagramLabelActivityData {
  imageUrl: string;
  altText?: string;
  pins: JourneyDiagramPin[];
  mode?: 'explore' | 'quiz';
  caption?: string;
}

export interface JourneyOrderingStep {
  id: string;
  text: string;
}

export interface JourneyOrderingActivityData {
  prompt?: string;
  steps: JourneyOrderingStep[]; // Stored in the CORRECT order; shuffled for students
  explanation?: string;
}

export type JourneyTrueFalseStyle =
  | 'statement'
  | 'spot_error'
  | 'clinical'
  | 'diagram'
  | 'concept'
  | 'final';

export interface JourneyTrueFalseStatementItem {
  id: string;
  statement: string;
  correctAnswer: boolean;
  explanation: string;
  imageUrl?: string;
  imageCaption?: string;
  medicalTermEn?: string;
  topicTag?: string;
}

export interface JourneyTrueFalseActivityData {
  statement: string;
  correctAnswer: boolean;
  explanation: string;
  challengeStyle?: JourneyTrueFalseStyle;
  imageUrl?: string;
  imageCaption?: string;
  medicalTermEn?: string;
  context?: string;
  statements?: JourneyTrueFalseStatementItem[];
}

export interface JourneyQuickChallengeItem {
  id: string;
  prompt: string;
  options: [string, string] | [string, string, string] | [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface JourneyQuickChallengeActivityData {
  passScorePercent: number; // e.g., 70
  items: JourneyQuickChallengeItem[];
}

// ---------- New 8 Interactive Medical Challenge Schemas ----------

export interface JourneyMedicalMcqItem {
  id: string;
  prompt: string;
  imageUrl?: string;
  imageCaption?: string;
  options: string[]; // Customizable 2..6 options (default 4)
  correctIndex: number;
  explanation: string;
  medicalTermEn?: string;
  topicTag?: string;
}

export interface JourneyMedicalMcqActivityData {
  items: JourneyMedicalMcqItem[];
  passScorePercent?: number;
}

export interface JourneyFillBlankSlot {
  id: string;
  acceptedAnswers: string[];
}

export interface JourneyFillBlankItem {
  id: string;
  promptTemplate: string; // Uses ___ for each blank placeholder in order
  blanks: JourneyFillBlankSlot[];
  inputMode: 'type' | 'word_bank';
  wordBank?: string[];
  explanation: string;
  imageUrl?: string;
  medicalTermEn?: string;
  topicTag?: string;
}

export interface JourneyFillBlankActivityData {
  items: JourneyFillBlankItem[];
}

export interface JourneyImageIdItem {
  id: string;
  imageUrl: string;
  imageCaption?: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  categoryTag?: string;
}

export interface JourneyImageIdActivityData {
  items: JourneyImageIdItem[];
  passScorePercent?: number;
}

/**
 * Reusable question snapshot used by Timed Challenge, Clinical Case stages,
 * Mistakes Review, Unit Review, and Legendary Challenge without duplicating DB docs.
 */
export type JourneyEmbeddedQuestionKind = 'mcq' | 'true_false' | 'fill_blank' | 'image_id';

export interface JourneyEmbeddedQuestion {
  id: string;
  kind: JourneyEmbeddedQuestionKind;
  prompt: string;
  imageUrl?: string;
  imageCaption?: string;
  medicalTermEn?: string;
  topicTag?: string;
  sourceLessonId?: string;
  sourceLessonTitle?: string;
  sourceActivityId?: string;
  sourceActivityType?: JourneyActivityType;
  // For mcq / image_id
  options?: string[];
  correctIndex?: number;
  // For true_false
  correctBoolean?: boolean;
  // For fill_blank
  promptTemplate?: string;
  blanks?: JourneyFillBlankSlot[];
  inputMode?: 'type' | 'word_bank';
  wordBank?: string[];
  explanation: string;
}

export interface JourneyTimedChallengeActivityData {
  totalSeconds: number;
  perQuestionSeconds?: number;
  passScorePercent: number;
  autoAdvance?: boolean;
  sourceLessonIds?: string[];
  items: JourneyEmbeddedQuestion[];
}

export interface JourneyClinicalCaseAttachment {
  url: string;
  caption?: string;
}

export interface JourneyClinicalCaseStage {
  id: string;
  title: string;
  revealSection?: 'hpi' | 'findings' | 'labs' | 'attachments' | 'none';
  extraNote?: string;
  question: JourneyEmbeddedQuestion;
}

export interface JourneyClinicalCaseActivityData {
  patientInfo: {
    age?: string;
    gender?: 'male' | 'female' | 'other' | string;
    title?: string;
  };
  chiefComplaint: string;
  hpi: string;
  clinicalFindings: string;
  labResults: string;
  attachments?: JourneyClinicalCaseAttachment[];
  stages: JourneyClinicalCaseStage[];
  summaryNote?: string;
}

export interface JourneyMistakesReviewActivityData {
  scope: 'lesson' | 'part' | 'subject';
  maxItems?: number;
  emptyMessage?: string;
}

export interface JourneyUnitReviewActivityData {
  sourceLessonIds: string[];
  shuffleQuestions: boolean;
  maxQuestions?: number;
  passScorePercent: number;
  extraItems?: JourneyEmbeddedQuestion[];
}

export interface JourneyLegendaryChallengeActivityData {
  sourceLessonIds: string[];
  passScorePercent: number;
  maxAttempts: number;
  shuffleQuestions: boolean;
  extraItems?: JourneyEmbeddedQuestion[];
}

export type JourneyActivityData =
  | JourneyReadingActivityData
  | JourneyFlashcardsActivityData
  | JourneyMatchingActivityData
  | JourneyDiagramLabelActivityData
  | JourneyOrderingActivityData
  | JourneyTrueFalseActivityData
  | JourneyQuickChallengeActivityData
  | JourneyMedicalMcqActivityData
  | JourneyFillBlankActivityData
  | JourneyImageIdActivityData
  | JourneyTimedChallengeActivityData
  | JourneyClinicalCaseActivityData
  | JourneyMistakesReviewActivityData
  | JourneyUnitReviewActivityData
  | JourneyLegendaryChallengeActivityData;

export interface JourneyActivity {
  id: string;
  type: JourneyActivityType;
  title: string;
  instructions?: string;
  order: number;
  xpReward?: number;
  status?: JourneyPublishStatus;
  lessonId?: string;
  createdAt?: string;
  updatedAt?: string;
  data: JourneyActivityData;
}

/**
 * Per-student mistake record isolated strictly under users/{userId}/journey_mistakes/{mistakeId}
 * (or guest localStorage scoped to 'guest').
 */
export interface JourneyMistakeRecord {
  id: string;
  userId: string;
  lessonId: string;
  partId: string;
  subjectId: string;
  activityId: string;
  activityType: JourneyActivityType;
  topicTag?: string;
  questionSnapshot: JourneyEmbeddedQuestion;
  wrongCount: number;
  resolved: boolean;
  lastWrongAt: string;
  resolvedAt?: string;
}

export interface JourneyLesson {
  id: string;
  yearId: string;
  subjectId: string;
  partId: string;
  titleAr: string;
  titleEn?: string;
  summary: string;
  order: number;
  isFinalChallenge: boolean;
  status: JourneyPublishStatus;
  xpReward: number;
  estimatedMinutes: number;
  requirePreviousLesson: boolean;
  previousLessonId?: string;
  previousPartFinalLessonId?: string;
  activities: JourneyActivity[];
  references?: string[];
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------- Student Progress & Gamification ----------

export interface StudentJourneyLessonProgress {
  lessonId: string;
  subjectId: string;
  partId: string;
  yearId: string;
  userId: string;
  status: 'in_progress' | 'completed';
  currentActivityIndex: number;
  completedActivityIds: string[];
  earnedXp: number;
  scorePercent?: number;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  lessonTitleAr?: string;
  isFinalChallenge?: boolean;
}

export interface StudentJourneyStats {
  userId: string;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string; // YYYY-MM-DD (UTC boundary consistent)
  lessonsCompletedCount: number;
  partsCompletedCount: number;
  completedLessonIds: string[];
  completedPartIds: string[];
  earnedAchievementIds: string[];
  subjectXp: Record<string, number>;
  lastLessonId?: string;
  lastSubjectId?: string;
  lastPartId?: string;
  lastYearId?: string;
  updatedAt: string;
}

export interface JourneyAchievementDefinition {
  id: string;
  titleAr: string;
  descriptionAr: string;
  icon: 'sparkles' | 'award' | 'flame' | 'trophy' | 'graduation' | 'star' | 'target';
  color: string;
}

export interface JourneyLessonNodeView {
  lesson: JourneyLesson;
  state: JourneyNodeState;
  progress?: StudentJourneyLessonProgress;
}

export interface JourneyPartPathView {
  part: JourneyPart;
  unlocked: boolean;
  completed: boolean;
  completedLessonsCount: number;
  totalLessonsCount: number;
  nodes: JourneyLessonNodeView[];
}

export interface JourneySubjectPathView {
  subject: JourneySubject;
  parts: JourneyPartPathView[];
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  earnedXp: number;
  nextLesson: JourneyLesson | null;
}

export interface JourneyAdminSummaryStats {
  yearsCount: number;
  subjectsCount: number;
  publishedSubjectsCount: number;
  partsCount: number;
  lessonsCount: number;
  publishedLessonsCount: number;
  trackedStudentsCount: number;
  totalCompletionsAcrossStudents: number;
  totalXpAcrossStudents: number;
}
