export type JourneyPublishStatus = 'draft' | 'published';

export type JourneyActivityType =
  | 'reading'
  | 'flashcards'
  | 'matching'
  | 'diagram_label'
  | 'ordering'
  | 'true_false'
  | 'quick_challenge';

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

export interface JourneyTrueFalseActivityData {
  statement: string;
  correctAnswer: boolean;
  explanation: string;
  challengeStyle?: JourneyTrueFalseStyle;
  imageUrl?: string;
  imageCaption?: string;
  medicalTermEn?: string;
  context?: string;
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

export interface JourneyActivity {
  id: string;
  type: JourneyActivityType;
  title: string;
  instructions?: string;
  order: number;
  xpReward?: number;
  data:
    | JourneyReadingActivityData
    | JourneyFlashcardsActivityData
    | JourneyMatchingActivityData
    | JourneyDiagramLabelActivityData
    | JourneyOrderingActivityData
    | JourneyTrueFalseActivityData
    | JourneyQuickChallengeActivityData;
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
