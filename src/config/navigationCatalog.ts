import React from 'react';
import {
  Home,
  Compass,
  ClipboardCheck,
  Bell,
  Menu,
  BookOpen,
  FolderOpen,
  Video,
  Calendar,
  BookA,
  FileText,
  GraduationCap,
  Users,
  Calculator,
  Timer,
  Settings,
  Layers,
  Sparkles,
  Megaphone,
  BarChart3,
  Lightbulb,
  Stethoscope,
  Activity,
  HelpCircle,
  User,
  ShieldCheck,
  Search,
  Send,
  HeartPulse,
  Award,
  Bookmark,
} from 'lucide-react';
import { ActivePage } from '../types';

export type MobileNavDestinationId =
  | 'main'
  | 'journey'
  | 'mcq'
  | 'notifications'
  | 'more'
  | 'schedule'
  | 'subjects'
  | 'resources'
  | 'videos'
  | 'dictionary'
  | 'articles'
  | 'college'
  | 'innova'
  | 'gpa'
  | 'pomodoro'
  | 'account';

export type MobileNavIconId =
  | 'home'
  | 'compass'
  | 'clipboard-check'
  | 'bell'
  | 'menu'
  | 'book-open'
  | 'folder-open'
  | 'video'
  | 'calendar'
  | 'book-a'
  | 'file-text'
  | 'graduation-cap'
  | 'users'
  | 'calculator'
  | 'timer'
  | 'settings'
  | 'layers'
  | 'sparkles'
  | 'megaphone'
  | 'bar-chart-3'
  | 'lightbulb'
  | 'stethoscope'
  | 'activity'
  | 'help-circle'
  | 'user'
  | 'shield-check'
  | 'search'
  | 'send'
  | 'heart-pulse'
  | 'award'
  | 'bookmark';

export interface MobileNavItemConfig {
  position: number;
  destinationId: MobileNavDestinationId;
  label: string;
  iconId: MobileNavIconId;
}

export interface NavIconCatalogEntry {
  id: MobileNavIconId;
  labelAr: string;
  category: 'أساسي' | 'أكاديمي' | 'طبي' | 'أدوات';
  component: React.ComponentType<{ className?: string }>;
}

export interface NavDestinationCatalogEntry {
  id: MobileNavDestinationId;
  titleAr: string;
  defaultShortLabel: string;
  defaultIconId: MobileNavIconId;
  kind: 'page' | 'notifications' | 'more' | 'gpa' | 'pomodoro' | 'account';
  page?: ActivePage;
  group: 'أساسي' | 'أكاديمي' | 'مجتمعي' | 'أدوات';
  descriptionAr: string;
}

export const NAV_ICON_CATALOG: NavIconCatalogEntry[] = [
  { id: 'home', labelAr: 'الرئيسية', category: 'أساسي', component: Home },
  { id: 'compass', labelAr: 'بوصلة / رحلة', category: 'أساسي', component: Compass },
  { id: 'bell', labelAr: 'إشعارات', category: 'أساسي', component: Bell },
  { id: 'menu', labelAr: 'قائمة / المزيد', category: 'أساسي', component: Menu },
  { id: 'search', labelAr: 'بحث', category: 'أساسي', component: Search },
  { id: 'user', labelAr: 'حسابي', category: 'أساسي', component: User },
  { id: 'settings', labelAr: 'إعدادات', category: 'أساسي', component: Settings },
  { id: 'bookmark', labelAr: 'محفوظات', category: 'أساسي', component: Bookmark },

  { id: 'clipboard-check', labelAr: 'اختبارات / أسئلة', category: 'أكاديمي', component: ClipboardCheck },
  { id: 'book-open', labelAr: 'كتاب مفتوح', category: 'أكاديمي', component: BookOpen },
  { id: 'folder-open', labelAr: 'مصادر / مكتبة', category: 'أكاديمي', component: FolderOpen },
  { id: 'video', labelAr: 'فيديو / محاضرات', category: 'أكاديمي', component: Video },
  { id: 'calendar', labelAr: 'جدول / تقويم', category: 'أكاديمي', component: Calendar },
  { id: 'book-a', labelAr: 'مصطلحات / قاموس', category: 'أكاديمي', component: BookA },
  { id: 'file-text', labelAr: 'مقالات / نصوص', category: 'أكاديمي', component: FileText },
  { id: 'graduation-cap', labelAr: 'تخرج / كلية', category: 'أكاديمي', component: GraduationCap },

  { id: 'stethoscope', labelAr: 'سماعة طبيب', category: 'طبي', component: Stethoscope },
  { id: 'heart-pulse', labelAr: 'نبض / طب', category: 'طبي', component: HeartPulse },
  { id: 'activity', labelAr: 'نشاط / تقدم', category: 'طبي', component: Activity },
  { id: 'award', labelAr: 'إنجاز / شارة', category: 'طبي', component: Award },
  { id: 'sparkles', labelAr: 'تعلّم ذكي', category: 'طبي', component: Sparkles },
  { id: 'lightbulb', labelAr: 'فكرة / تلميح', category: 'طبي', component: Lightbulb },
  { id: 'bar-chart-3', labelAr: 'إحصائيات', category: 'طبي', component: BarChart3 },

  { id: 'users', labelAr: 'مجتمع / جمعية', category: 'أدوات', component: Users },
  { id: 'calculator', labelAr: 'حاسبة GPA', category: 'أدوات', component: Calculator },
  { id: 'timer', labelAr: 'مؤقت تركيز', category: 'أدوات', component: Timer },
  { id: 'megaphone', labelAr: 'إعلانات', category: 'أدوات', component: Megaphone },
  { id: 'layers', labelAr: 'أقسام', category: 'أدوات', component: Layers },
  { id: 'send', labelAr: 'تواصل / بوت', category: 'أدوات', component: Send },
  { id: 'help-circle', labelAr: 'مساعدة', category: 'أدوات', component: HelpCircle },
  { id: 'shield-check', labelAr: 'توثيق / أمان', category: 'أدوات', component: ShieldCheck },
];

export const NAV_ICON_MAP: Record<MobileNavIconId, React.ComponentType<{ className?: string }>> =
  NAV_ICON_CATALOG.reduce((acc, item) => {
    acc[item.id] = item.component;
    return acc;
  }, {} as Record<MobileNavIconId, React.ComponentType<{ className?: string }>>);

export const NAV_DESTINATION_CATALOG: NavDestinationCatalogEntry[] = [
  {
    id: 'main',
    titleAr: 'الصفحة الرئيسية',
    defaultShortLabel: 'الرئيسية',
    defaultIconId: 'home',
    kind: 'page',
    page: 'main',
    group: 'أساسي',
    descriptionAr: 'اللوحة الرئيسية للمنصة والملخص اليومي',
  },
  {
    id: 'journey',
    titleAr: 'رحلتك في الطب',
    defaultShortLabel: 'رحلتك',
    defaultIconId: 'compass',
    kind: 'page',
    page: 'journey',
    group: 'أساسي',
    descriptionAr: 'المسار التفاعلي والتحديات الطبية اليومية',
  },
  {
    id: 'mcq',
    titleAr: 'بنك الأسئلة MCQ',
    defaultShortLabel: 'الأسئلة',
    defaultIconId: 'clipboard-check',
    kind: 'page',
    page: 'mcq',
    group: 'أساسي',
    descriptionAr: 'تدريبات واختبارات اختيار من متعدد حسب المواد',
  },
  {
    id: 'notifications',
    titleAr: 'الإشعارات والتنبيهات',
    defaultShortLabel: 'الإشعارات',
    defaultIconId: 'bell',
    kind: 'notifications',
    group: 'أساسي',
    descriptionAr: 'فتح نافذة الإعلانات والتنبيهات القادمة',
  },
  {
    id: 'more',
    titleAr: 'المزيد (جميع الأقسام)',
    defaultShortLabel: 'المزيد',
    defaultIconId: 'menu',
    kind: 'more',
    group: 'أساسي',
    descriptionAr: 'فتح قائمة الوصول السريع لكافة أقسام المنصة',
  },
  {
    id: 'schedule',
    titleAr: 'الجدول الدراسي',
    defaultShortLabel: 'الجدول',
    defaultIconId: 'calendar',
    kind: 'page',
    page: 'schedule',
    group: 'أكاديمي',
    descriptionAr: 'مواعيد المحاضرات والتقويم الأكاديمي',
  },
  {
    id: 'subjects',
    titleAr: 'المواد الدراسية',
    defaultShortLabel: 'المواد',
    defaultIconId: 'book-open',
    kind: 'page',
    page: 'subjects',
    group: 'أكاديمي',
    descriptionAr: 'استعراض المقررات وتفاصيل كل مادة',
  },
  {
    id: 'resources',
    titleAr: 'المصادر والمكتبة',
    defaultShortLabel: 'المصادر',
    defaultIconId: 'folder-open',
    kind: 'page',
    page: 'resources',
    group: 'أكاديمي',
    descriptionAr: 'الكتب والمراجع والملخصات وبوتات التلجرام',
  },
  {
    id: 'videos',
    titleAr: 'المكتبة المرئية',
    defaultShortLabel: 'الفيديو',
    defaultIconId: 'video',
    kind: 'page',
    page: 'videos',
    group: 'أكاديمي',
    descriptionAr: 'الشروحات والمحاضرات المرئية المسجّلة',
  },
  {
    id: 'dictionary',
    titleAr: 'المصطلحات الطبية',
    defaultShortLabel: 'المصطلحات',
    defaultIconId: 'book-a',
    kind: 'page',
    page: 'dictionary',
    group: 'أكاديمي',
    descriptionAr: 'قاموس المصطلحات الطبية مع النطق والشرح',
  },
  {
    id: 'articles',
    titleAr: 'المقالات والأخبار',
    defaultShortLabel: 'المقالات',
    defaultIconId: 'file-text',
    kind: 'page',
    page: 'articles',
    group: 'مجتمعي',
    descriptionAr: 'أخبار الكلية والمقالات والإعلانات الرسمية',
  },
  {
    id: 'college',
    titleAr: 'عن الكلية',
    defaultShortLabel: 'الكلية',
    defaultIconId: 'graduation-cap',
    kind: 'page',
    page: 'college',
    group: 'مجتمعي',
    descriptionAr: 'معلومات الكلية ونظام الساعات المعتمدة',
  },
  {
    id: 'innova',
    titleAr: 'جمعية INNOVA',
    defaultShortLabel: 'إنوفا',
    defaultIconId: 'users',
    kind: 'page',
    page: 'innova',
    group: 'مجتمعي',
    descriptionAr: 'أعضاء ومحتوى وأنشطة جمعية إنوفا',
  },
  {
    id: 'gpa',
    titleAr: 'حاسبة المعدل GPA',
    defaultShortLabel: 'المعدل',
    defaultIconId: 'calculator',
    kind: 'gpa',
    group: 'أدوات',
    descriptionAr: 'فتح حاسبة المعدل التراكمي GPA',
  },
  {
    id: 'pomodoro',
    titleAr: 'مؤقت التركيز',
    defaultShortLabel: 'التركيز',
    defaultIconId: 'timer',
    kind: 'pomodoro',
    group: 'أدوات',
    descriptionAr: 'فتح مؤقت المذاكرة والتركيز بومودورو',
  },
  {
    id: 'account',
    titleAr: 'حسابي / تسجيل الدخول',
    defaultShortLabel: 'حسابي',
    defaultIconId: 'user',
    kind: 'account',
    group: 'أدوات',
    descriptionAr: 'فتح ملف الطالب وتفضيلاته أو تسجيل الدخول',
  },
];

export const NAV_DESTINATION_MAP: Record<MobileNavDestinationId, NavDestinationCatalogEntry> =
  NAV_DESTINATION_CATALOG.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<MobileNavDestinationId, NavDestinationCatalogEntry>);

export const DEFAULT_MOBILE_NAV_CONFIG: MobileNavItemConfig[] = [
  { position: 1, destinationId: 'main', label: 'الرئيسية', iconId: 'home' },
  { position: 2, destinationId: 'journey', label: 'رحلتك', iconId: 'compass' },
  { position: 3, destinationId: 'mcq', label: 'الأسئلة', iconId: 'clipboard-check' },
  { position: 4, destinationId: 'notifications', label: 'الإشعارات', iconId: 'bell' },
  { position: 5, destinationId: 'more', label: 'المزيد', iconId: 'menu' },
];

export const VALID_DESTINATION_IDS = new Set<string>(NAV_DESTINATION_CATALOG.map((d) => d.id));
export const VALID_ICON_IDS = new Set<string>(NAV_ICON_CATALOG.map((i) => i.id));

/**
 * Safely validates and normalizes any mobile navigation config read from Firestore or cache.
 * Always guarantees exactly 5 valid positions backed by real registered routes and local icons.
 */
export function sanitizeMobileNavConfig(raw: unknown): MobileNavItemConfig[] {
  if (!Array.isArray(raw) || raw.length !== 5) {
    return DEFAULT_MOBILE_NAV_CONFIG.map((item) => ({ ...item }));
  }

  return DEFAULT_MOBILE_NAV_CONFIG.map((fallback, index) => {
    const candidate = raw[index] as Partial<MobileNavItemConfig> | null | undefined;
    if (!candidate || typeof candidate !== 'object') {
      return { ...fallback };
    }

    const destId =
      typeof candidate.destinationId === 'string' && VALID_DESTINATION_IDS.has(candidate.destinationId)
        ? (candidate.destinationId as MobileNavDestinationId)
        : fallback.destinationId;

    const destMeta = NAV_DESTINATION_MAP[destId];

    const iconId =
      typeof candidate.iconId === 'string' && VALID_ICON_IDS.has(candidate.iconId)
        ? (candidate.iconId as MobileNavIconId)
        : destMeta.defaultIconId;

    const rawLabel = typeof candidate.label === 'string' ? candidate.label.trim() : '';
    const label = rawLabel.length >= 1 && rawLabel.length <= 24 ? rawLabel : destMeta.defaultShortLabel;

    return {
      position: index + 1,
      destinationId: destId,
      label,
      iconId,
    };
  });
}

export function getNavIconComponent(iconId: string): React.ComponentType<{ className?: string }> {
  return NAV_ICON_MAP[iconId as MobileNavIconId] || Home;
}
