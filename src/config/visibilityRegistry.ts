import { ActivePage } from '../types';
import { SectionVisibility } from '../services/firebase';

export type HomeSectionId =
  | 'welcome'
  | 'featured'
  | 'ad_mid_1'
  | 'medium_cards'
  | 'quick_tools'
  | 'level_and_announcements'
  | 'ad_mid_2';

export type FeaturedCardId = 'journey' | 'mcq';
export type MediumCardId = 'resources' | 'videos' | 'articles';

export const DEFAULT_HOME_SECTION_ORDER: HomeSectionId[] = [
  'welcome',
  'featured',
  'ad_mid_1',
  'medium_cards',
  'quick_tools',
  'level_and_announcements',
  'ad_mid_2',
];

export const DEFAULT_FEATURED_CARD_ORDER: FeaturedCardId[] = ['journey', 'mcq'];
export const DEFAULT_MEDIUM_CARD_ORDER: MediumCardId[] = ['resources', 'videos', 'articles'];

export const HOME_SECTION_LABELS: Record<HomeSectionId, { title: string; description: string }> = {
  welcome: {
    title: 'قسم الترحيب والمحاضرة القادمة',
    description: 'العنوان الترحيبي باسم الطالب وبطاقة المحاضرة القادمة وزر الدخول',
  },
  featured: {
    title: 'البطاقات الرئيسية المميّزة',
    description: 'بطاقتا «رحلتك في الطب» (مع الإحصائيات) و«بنك الأسئلة MCQ»',
  },
  ad_mid_1: {
    title: 'المساحة الإعلانية الوسطى (1)',
    description: 'البنر الإعلاني الأول أسفل البطاقات المميّزة',
  },
  medium_cards: {
    title: 'بطاقات الأقسام المتوسطة',
    description: 'المصادر والمكتبة، المكتبة المرئية، والإعلانات والمقالات',
  },
  quick_tools: {
    title: 'شريط الأدوات والروابط السريعة',
    description: 'اختصارات الجدول، المواد، المصطلحات، إنوفا، الكلية، GPA ومؤقت التركيز',
  },
  level_and_announcements: {
    title: 'مستواك الدراسي وآخر الإعلانات',
    description: 'اختيار المواد الحالية مع قائمة أحدث الإعلانات والتنبيهات',
  },
  ad_mid_2: {
    title: 'المساحة الإعلانية السفلية (2)',
    description: 'البنر الإعلاني الثاني أسفل الصفحة الرئيسية',
  },
};

export const FEATURED_CARD_LABELS: Record<FeaturedCardId, string> = {
  journey: 'بطاقة رحلتك في الطب',
  mcq: 'بطاقة بنك الأسئلة MCQ',
};

export const MEDIUM_CARD_LABELS: Record<MediumCardId, string> = {
  resources: 'بطاقة المصادر والمكتبة',
  videos: 'بطاقة المكتبة المرئية',
  articles: 'بطاقة الإعلانات والمقالات',
};

export interface VisibilityControlItem {
  key: keyof SectionVisibility;
  labelAr: string;
  descriptionAr: string;
  group: 'pages' | 'home_cards' | 'features';
}

export const VISIBILITY_CONTROL_CATALOG: VisibilityControlItem[] = [
  // 1. Pages (direct URLs + menus + links all guarded; Admin panel is NEVER toggleable)
  { key: 'heroSection', labelAr: 'شاشة البداية الترحيبية', descriptionAr: 'الشاشة الأولى قبل دخول اللوحة الرئيسية', group: 'pages' },
  { key: 'journeySection', labelAr: 'صفحة رحلتك في الطب', descriptionAr: 'المسار التفاعلي والتحديات الطبية الـ 13', group: 'pages' },
  { key: 'mcqSection', labelAr: 'صفحة بنك الأسئلة MCQ', descriptionAr: 'الاختبارات والتدريبات موزّعة حسب المواد', group: 'pages' },
  { key: 'scheduleSection', labelAr: 'صفحة الجدول الدراسي', descriptionAr: 'إدارة المحاضرات والتقويم والتذكيرات', group: 'pages' },
  { key: 'subjectsSection', labelAr: 'صفحة المواد الدراسية', descriptionAr: 'المقررات وتفاصيل كل مادة دراسية', group: 'pages' },
  { key: 'resourcesSection', labelAr: 'صفحة المصادر والمكتبة', descriptionAr: 'الكتب والملخصات والأطالس والروابط', group: 'pages' },
  { key: 'videosSection', labelAr: 'صفحة المكتبة المرئية', descriptionAr: 'الفيديوهات والشروحات المسجّلة', group: 'pages' },
  { key: 'medicalDictionarySection', labelAr: 'صفحة المصطلحات الطبية', descriptionAr: 'القاموس الطبي والنطق الصوتي', group: 'pages' },
  { key: 'articlesSection', labelAr: 'صفحة المقالات والأخبار', descriptionAr: 'المقالات الأكاديمية والإعلانات الرسمية', group: 'pages' },
  { key: 'collegeInfoSection', labelAr: 'صفحة عن الكلية', descriptionAr: 'معلومات الكلية ونظام الساعات المعتمدة', group: 'pages' },
  { key: 'innovaSection', labelAr: 'صفحة جمعية INNOVA', descriptionAr: 'ملف الجمعية والأعضاء والمحتوى العلمي', group: 'pages' },
  { key: 'gpaCalculator', labelAr: 'حاسبة المعدل التراكمي GPA', descriptionAr: 'صفحة ونافذة حساب المعدل والساعات', group: 'pages' },
  { key: 'pomodoroTimer', labelAr: 'مؤقت التركيز والدراسة', descriptionAr: 'صفحة ونافذة مؤقت بومودورو التفاعلي', group: 'pages' },

  // 2. Home Cards & Blocks
  { key: 'homeWelcomeHeader', labelAr: 'ترويسة الترحيب بالرئيسية', descriptionAr: 'التحية الشخصية وبطاقة المحاضرة القادمة', group: 'home_cards' },
  { key: 'homeFeaturedCards', labelAr: 'قسم البطاقات المميّزة', descriptionAr: 'الصف العلوي الذي يضم بطاقتي الرحلة والأسئلة', group: 'home_cards' },
  { key: 'homeJourneyCard', labelAr: 'بطاقة رحلتك في الطب', descriptionAr: 'بطاقة الرحلة والإحصائيات الأربع بالرئيسية', group: 'home_cards' },
  { key: 'homeMcqCard', labelAr: 'بطاقة بنك الأسئلة MCQ', descriptionAr: 'بطاقة التدريب على الأسئلة بالرئيسية', group: 'home_cards' },
  { key: 'homeMediumCards', labelAr: 'قسم البطاقات المتوسطة', descriptionAr: 'الصف الذي يضم المصادر والفيديو والإعلانات', group: 'home_cards' },
  { key: 'homeResourcesCard', labelAr: 'بطاقة المصادر والمكتبة', descriptionAr: 'بطاقة الكتب والملخصات بالرئيسية', group: 'home_cards' },
  { key: 'homeVideosCard', labelAr: 'بطاقة المكتبة المرئية', descriptionAr: 'بطاقة المحاضرات المسجّلة بالرئيسية', group: 'home_cards' },
  { key: 'homeArticlesCard', labelAr: 'بطاقة الإعلانات والمقالات', descriptionAr: 'بطاقة آخر الأخبار بالرئيسية', group: 'home_cards' },
  { key: 'homeQuickToolsStrip', labelAr: 'شريط الأدوات السريعة', descriptionAr: 'صف الاختصارات السريع أسفل البطاقات', group: 'home_cards' },
  { key: 'homeAcademicLevelCard', labelAr: 'بطاقة مستواك الدراسي', descriptionAr: 'بطاقة اختيار المواد الحالية وحساب الطالب', group: 'home_cards' },
  { key: 'homeAnnouncementsCard', labelAr: 'بطاقة آخر الإعلانات', descriptionAr: 'قائمة أحدث الإعلانات بالرئيسية', group: 'home_cards' },
  { key: 'homeAdSlots', labelAr: 'المساحات الإعلانية بالرئيسية', descriptionAr: 'عرض أو إخفاء بنرات الإعلانات في الرئيسية', group: 'home_cards' },

  // 3. Global Features, Chrome & Buttons
  { key: 'newsTicker', labelAr: 'شريط الأخبار العاجلة', descriptionAr: 'الشريط المتحرك أسفل الترويسة العلوية', group: 'features' },
  { key: 'heroButtons', labelAr: 'أزرار شاشة البداية', descriptionAr: 'أزرار الدخول والتثبيت وإنوفا في شاشة الترحيب', group: 'features' },
  { key: 'heroStats', labelAr: 'إحصائيات الترحيب', descriptionAr: 'عرض إحصائيات التعلّم والإنجازات', group: 'features' },
  { key: 'telegramCard', labelAr: 'روابط وأزرار بوت التلجرام', descriptionAr: 'إظهار روابط بوت التلجرام في القوائم والبطاقات', group: 'features' },
  { key: 'globalSearchButton', labelAr: 'زر البحث الشامل', descriptionAr: 'مربع البحث السريع في الشريط العلوي', group: 'features' },
  { key: 'notificationsButton', labelAr: 'زر الإشعارات والتنبيهات', descriptionAr: 'أيقونة الجرس في الشريط العلوي', group: 'features' },
  { key: 'downloadsButton', labelAr: 'زر التحميل والتثبيت السريع', descriptionAr: 'أيقونة تحميل التطبيق / ZIP في الترويسة', group: 'features' },
  { key: 'authButton', labelAr: 'زر تسجيل الدخول / الحساب', descriptionAr: 'أيقونة حساب الطالب في الشريط العلوي', group: 'features' },
  { key: 'announcementsBanner', labelAr: 'بنر التنبيهات', descriptionAr: 'إظهار تنبيهات المنصة العامة', group: 'features' },
  { key: 'contactFooter', labelAr: 'تذييل الصفحة (Footer)', descriptionAr: 'شريط الحقوق والروابط أسفل الصفحات', group: 'features' },
  { key: 'pwaInstallPrompt', labelAr: 'تنبيه تثبيت التطبيق PWA', descriptionAr: 'نافذة اقتراح تثبيت التطبيق على الهاتف', group: 'features' },
];

export const PAGE_TO_VISIBILITY_KEY: Partial<Record<ActivePage, keyof SectionVisibility>> = {
  landing: 'heroSection',
  journey: 'journeySection',
  mcq: 'mcqSection',
  schedule: 'scheduleSection',
  subjects: 'subjectsSection',
  'subject-detail': 'subjectsSection',
  resources: 'resourcesSection',
  videos: 'videosSection',
  dictionary: 'medicalDictionarySection',
  articles: 'articlesSection',
  college: 'collegeInfoSection',
  innova: 'innovaSection',
  gpa: 'gpaCalculator',
  pomodoro: 'pomodoroTimer',
};

export function isPageVisible(page: ActivePage, vis?: Partial<SectionVisibility>): boolean {
  if (page === 'main') return true;
  if (!vis) return true;
  const key = PAGE_TO_VISIBILITY_KEY[page];
  if (!key) return true;
  return vis[key] !== false;
}

export function isDestinationVisible(
  destinationId: string,
  vis?: Partial<SectionVisibility>
): boolean {
  if (!vis) return true;
  switch (destinationId) {
    case 'main':
    case 'more':
      return true;
    case 'notifications':
      return vis.notificationsButton !== false;
    case 'account':
      return vis.authButton !== false;
    case 'journey':
      return vis.journeySection !== false;
    case 'mcq':
      return vis.mcqSection !== false;
    case 'schedule':
      return vis.scheduleSection !== false;
    case 'subjects':
      return vis.subjectsSection !== false;
    case 'resources':
      return vis.resourcesSection !== false;
    case 'videos':
      return vis.videosSection !== false;
    case 'dictionary':
      return vis.medicalDictionarySection !== false;
    case 'articles':
      return vis.articlesSection !== false;
    case 'college':
      return vis.collegeInfoSection !== false;
    case 'innova':
      return vis.innovaSection !== false;
    case 'gpa':
      return vis.gpaCalculator !== false;
    case 'pomodoro':
      return vis.pomodoroTimer !== false;
    default:
      return true;
  }
}

function sanitizeOrderedIds<T extends string>(raw: unknown, defaults: T[]): T[] {
  const validSet = new Set<string>(defaults);
  const result: T[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && validSet.has(item) && !result.includes(item as T)) {
        result.push(item as T);
      }
    }
  }
  for (const fallback of defaults) {
    if (!result.includes(fallback)) {
      result.push(fallback);
    }
  }
  return result;
}

export function sanitizeHomeSectionOrder(raw: unknown): HomeSectionId[] {
  return sanitizeOrderedIds(raw, DEFAULT_HOME_SECTION_ORDER);
}

export function sanitizeFeaturedCardOrder(raw: unknown): FeaturedCardId[] {
  return sanitizeOrderedIds(raw, DEFAULT_FEATURED_CARD_ORDER);
}

export function sanitizeMediumCardOrder(raw: unknown): MediumCardId[] {
  return sanitizeOrderedIds(raw, DEFAULT_MEDIUM_CARD_ORDER);
}
