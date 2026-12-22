export type ActivePage = 'landing' | 'main' | 'college' | 'subjects' | 'subject-detail' | 'schedule' | 'resources' | 'articles' | 'videos' | 'dictionary' | 'innova' | 'mcq' | 'journey' | 'gpa' | 'pomodoro';

export type SubjectId =
  | 'anatomy'
  | 'physiology'
  | 'biochemistry'
  | 'microbiology'
  | 'pathology'
  | 'pharmacology'
  | 'community-medicine'
  | 'internal-medicine'
  | 'pediatrics'
  | 'surgery'
  | 'obstetrics-gynecology'
  | string;

export interface ArticleItem {
  id: string;
  title: string;
  subtitle?: string;
  content: string; // rich text / markdown
  coverImage?: string;
  category?: string;
  tags?: string[];
  status: 'draft' | 'published';
  author?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string; // URL or Base64
  thumbnailUrl?: string;
  duration?: string;
  order: number;
  visible: boolean; // published or hidden
  fileType?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TickerItem {
  id: string;
  text: string;
  badge?: string;
  link?: string;
  visible: boolean;
  order: number;
  createdAt: string;
}

export interface CollegeInfoData {
  title: string;
  tagline: string;
  image: string;
  overview: string;
  creditSystem: string;
  survivalTips: Array<{ id: string; title: string; description: string }>;
  customSections?: Array<{ id: string; title: string; content: string; image?: string }>;
}

export interface Subject {
  id: string;
  nameAr: string;
  nameEn: string;
  code: string;
  icon: string;
  color: string;
  image: string;
  description: string;
  credits: number;
  overview: string;
  keyTopics: string[];
  studyTips: string[];
  recommendedBooks: string[];
  lectureTopics: { id: string; titleAr: string; titleEn: string; duration: string; summary: string }[];
  updatedAt?: string;
}

export interface Lecture {
  id: string;
  userId?: string;
  title: string;
  subject: string;
  professor?: string;
  hall?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  dayOfWeek: string;
  notes?: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  notificationEnabled: boolean;
  createdAt: number;
}

export interface StudyResource {
  id: string;
  title: string;
  subjectId: SubjectId | 'general' | string;
  subjectTag?: string;
  category: 'telegram' | 'book' | 'video' | 'notes' | 'summary' | string;
  description: string;
  link: string;
  url?: string;
  isExternal?: boolean;
  icon?: string;
  order?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PersonalStudyResource {
  id: string;
  userId: string;
  title: string;
  description: string;
  url: string;
  subjectTag: string;
  category: 'book' | 'video' | 'telegram' | 'notes' | 'summary';
  createdAt: string;
  updatedAt: string;
}

export interface SubjectStudyProgress {
  id: string; // sanitized subjectId
  userId: string;
  subjectId: string;
  notes: string;
  completedTopicIds: string[];
  updatedAt: string;
}

export interface GpaCourse {
  id: string;
  userId?: string;
  name: string;
  credits: number;
  gradePoint: number; // 4.0 scale or standard scale
  gradeLetter: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  defaultScheduleView: 'calendar' | 'list';
  pomodoroWorkMinutes: number;
  pomodoroBreakMinutes: number;
  favoriteSubjects: string[];
  enrolledSubjects?: string[];
  savedResourceIds: string[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  college?: string;
  academicYear?: string;
  authProvider?: string;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  activeView: ActivePage;
  selectedSubjectId?: SubjectId;
}

export type MedicalTermVerificationStatus = 'verified' | 'needs_review' | 'draft';

export interface MedicalTermSource {
  name: string;
  url: string;
  accessedAt?: string;
}

export interface MedicalTerm {
  id: string;
  term_en: string;
  term_en_lower: string;
  term_ar: string;
  synonyms: string[];
  pronunciation: string;
  ipa: string;
  audio_url?: string;
  english_definition: string;
  arabic_definition: string;
  specialty: string;
  sources: MedicalTermSource[];
  verification_status: MedicalTermVerificationStatus;
  last_verified: string;
  search_tokens: string[];
  created_at: string;
  updated_at: string;
}

export interface InnovaInfoData {
  id: string;
  aboutTitle: string;
  aboutDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface InnovaMemberItem {
  id: string;
  name: string;
  position: string;
  photoUrl: string;
  photoStoragePath?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type InnovaContentCategory = 'articles' | 'events';

export interface InnovaContentItem {
  id: string;
  category: InnovaContentCategory;
  title: string;
  description: string;
  imageUrl: string;
  imageStoragePath?: string;
  published: boolean;
  eventDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type AdSlotId =
  | 'landing_top'
  | 'home_top'
  | 'home_mid_1'
  | 'home_mid_2'
  | 'college_top'
  | 'college_mid_1'
  | 'college_mid_2'
  | 'subjects_top'
  | 'subjects_mid_1'
  | 'subjects_mid_2'
  | 'subject_detail_top'
  | 'resources_top'
  | 'resources_mid_1'
  | 'schedule_top'
  | 'schedule_mid_1'
  | 'articles_top'
  | 'articles_mid_1'
  | 'dictionary_top'
  | 'dictionary_mid_1'
  | 'dictionary_mid_2'
  | 'videos_top'
  | 'videos_mid_1'
  | 'innova_top'
  | 'innova_mid_1';

export type AdPageKey =
  | 'landing'
  | 'home'
  | 'college'
  | 'subjects'
  | 'subject_detail'
  | 'resources'
  | 'schedule'
  | 'articles'
  | 'dictionary'
  | 'videos'
  | 'innova';

export type AdScheduleStatus = 'active' | 'paused' | 'scheduled' | 'expired';

export interface AdSettingsData {
  id: string;
  enabled: boolean;
  slotSizePx: number;
  disabledPages: AdPageKey[];
  updatedAt: string;
}

export interface AdBannerItem {
  id: string;
  imageUrl: string;
  altText: string;
  buttonText: string;
  buttonUrl: string;
  durationSeconds: number;
  order: number;
  active: boolean;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdStatsItem {
  id: string;
  views: number;
  clicks: number;
  updatedAt: string;
}

// --- Interactive MCQ Examination System Types ---
export type McqDifficulty = 'easy' | 'medium' | 'hard';
export type McqDifficultyFilter = 'all' | McqDifficulty;
export type McqReviewFilter = 'all' | 'wrong' | 'correct' | 'unanswered';

export interface McqQuestion {
  id: string;
  subject: string;
  topic: string;
  difficulty: McqDifficulty;
  question: string;
  options: [string, string, string, string];
  answer: number; // 0-based index into options (0..3)
  explanation: string;
  evidence?: string; // Admin review only — never displayed to students
  slide?: number | string; // Admin review only — never displayed to students
  updatedAt?: string;
}

export type McqStudentQuestion = Omit<McqQuestion, 'evidence' | 'slide'>;

export interface McqTopicMeta {
  total: number;
  easy: number;
  medium: number;
  hard: number;
  active?: boolean;
}

export interface McqSubjectMeta {
  total: number;
  topics: Record<string, McqTopicMeta>;
  active?: boolean;
  order?: number;
}

export interface McqMetaIndex {
  subjects: Record<string, McqSubjectMeta>;
  updatedAt: string | null;
}

export interface McqAttemptQuestion {
  question: McqStudentQuestion;
  shuffledOptions: [string, string, string, string];
  correctIndex: number;
}

export interface McqReviewItem {
  questionId: string;
  question: string;
  subject: string;
  topic: string;
  difficulty: McqDifficulty;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: number;
  status: 'correct' | 'wrong' | 'unanswered';
  explanation: string;
}

export interface McqScoreResult {
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: number;
  messageAr: string;
  items: McqReviewItem[];
}

export const INITIAL_MCQ_SUBJECTS: string[] = [
  'Anatomy',
  'Physiology',
  'Biochemistry',
  'Pharmacology',
  'Microbiology',
  'Pathology',
  'Community Medicine',
  'Internal Medicine',
  'Pediatrics',
  'Surgery',
  'Obstetrics & Gynecology',
];
