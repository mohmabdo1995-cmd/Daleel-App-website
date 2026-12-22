import { JourneyAchievementDefinition, JourneyActivityType } from '../../types/journey';

export const JOURNEY_DEFAULT_YEARS: Array<{
  id: string;
  yearNumber: number;
  nameAr: string;
  nameEn: string;
  description: string;
  order: number;
}> = [
  {
    id: 'year-1',
    yearNumber: 1,
    nameAr: 'السنة الأولى',
    nameEn: 'Year 1',
    description: 'المرحلة التمهيدية والعلوم الأساسية للسنة الأولى.',
    order: 1,
  },
  {
    id: 'year-2',
    yearNumber: 2,
    nameAr: 'السنة الثانية',
    nameEn: 'Year 2',
    description: 'المساقات الطبية الأساسية وبناء القاعدة العلمية.',
    order: 2,
  },
  {
    id: 'year-3',
    yearNumber: 3,
    nameAr: 'السنة الثالثة',
    nameEn: 'Year 3',
    description: 'الانتقال نحو الفهم التكاملي للأجهزة والأمراض.',
    order: 3,
  },
  {
    id: 'year-4',
    yearNumber: 4,
    nameAr: 'السنة الرابعة',
    nameEn: 'Year 4',
    description: 'المساقات ما قبل السريرية والسريرية المبكرة.',
    order: 4,
  },
  {
    id: 'year-5',
    yearNumber: 5,
    nameAr: 'السنة الخامسة',
    nameEn: 'Year 5',
    description: 'التعمّق السريري والتدريب التخصصي.',
    order: 5,
  },
  {
    id: 'year-6',
    yearNumber: 6,
    nameAr: 'السنة السادسة',
    nameEn: 'Year 6',
    description: 'الاستعداد السريري الشامل ومراجعة المهارات النهائية.',
    order: 6,
  },
];

export const JOURNEY_ACTIVITY_LABELS: Record<
  JourneyActivityType,
  { ar: string; shortAr: string; descriptionAr: string }
> = {
  reading: {
    ar: 'درس قراءة تعليمي',
    shortAr: 'قراءة',
    descriptionAr: 'نصوص وعناوين ومربعات إبراز وقوائم وجداول وصور ومراجع.',
  },
  flashcards: {
    ar: 'بطاقات استذكار (Flashcards)',
    shortAr: 'بطاقات',
    descriptionAr: 'بطاقات بوجهين مع قلب تفاعلي وتنقل وتتبع إتمام.',
  },
  matching: {
    ar: 'توصيل ومطابقة (Matching)',
    shortAr: 'مطابقة',
    descriptionAr: 'ربط المصطلحات الطبية بتعريفاتها مع تصحيح فوري.',
  },
  diagram_label: {
    ar: 'تحديد أجزاء الرسم (Diagram Label)',
    shortAr: 'تحديد رسم',
    descriptionAr: 'صورة تعليمية بنقاط تفاعلية يكشف الطالب مسمياتها وشرحها.',
  },
  ordering: {
    ar: 'ترتيب الخطوات (Ordering)',
    shortAr: 'ترتيب',
    descriptionAr: 'ترتيب خطوات أو عمليات حيوية في تسلسلها الصحيح.',
  },
  true_false: {
    ar: 'صح أم خطأ (True / False)',
    shortAr: 'صح/خطأ',
    descriptionAr: 'عبارة علمية بخيارين وتفسير فوري بعد الإجابة.',
  },
  quick_challenge: {
    ar: 'تحدٍ سريع (Quick Challenge)',
    shortAr: 'تحدٍ سريع',
    descriptionAr: 'مهمة تفاعلية قصيرة بشرط اجتياز وتغذية راجعة فورية.',
  },
};

export const JOURNEY_ACHIEVEMENTS: JourneyAchievementDefinition[] = [
  {
    id: 'first_lesson',
    titleAr: 'الخطوة الأولى',
    descriptionAr: 'إكمال أول درس بنجاح في رحلتك في الطب.',
    icon: 'sparkles',
    color: 'from-[#16958E] to-[#0f746e]',
  },
  {
    id: 'first_part',
    titleAr: 'إنجاز وحدة كاملة',
    descriptionAr: 'إكمال جميع دروس وحدة/جزء واحد واجتياز التحدي النهائي.',
    icon: 'award',
    color: 'from-[#071A3D] to-[#16958E]',
  },
  {
    id: 'xp_100',
    titleAr: '100 نقطة خبرة',
    descriptionAr: 'جمع 100 نقطة خبرة (XP) أو أكثر من التعلّم الفعلي.',
    icon: 'star',
    color: 'from-amber-500 to-amber-600',
  },
  {
    id: 'xp_500',
    titleAr: 'متعلّم مثابر',
    descriptionAr: 'جمع 500 نقطة خبرة (XP) عبر الدروس والوحدات.',
    icon: 'trophy',
    color: 'from-teal-600 to-[#071A3D]',
  },
  {
    id: 'streak_7',
    titleAr: 'التزام 7 أيام',
    descriptionAr: 'الحفاظ على سلسلة تعلّم يومية متواصلة لمدة 7 أيام.',
    icon: 'flame',
    color: 'from-orange-500 to-rose-500',
  },
  {
    id: 'subject_master',
    titleAr: 'إتقان مادة كاملة',
    descriptionAr: 'إكمال 100% من الدروس المنشورة في إحدى المواد الدراسية.',
    icon: 'graduation',
    color: 'from-[#071A3D] to-[#1e40af]',
  },
];

export const JOURNEY_STRINGS = {
  brandTitle: 'رحلتك في الطب ✦',
  brandEn: 'Daleelak Journey',
  tagline: 'Learn. Practice. Progress.',
  subtitle: 'تعلّم بخطوات يومية منظمة وتفاعل ممتع عبر مسارك الدراسي في كلية الطب.',
  backToDashboard: 'العودة للوحة الرئيسية',
  backToJourney: 'العودة إلى رحلتك',
  backToSubject: 'العودة لمسار المادة',
  continueLearning: 'تابع التعلّم',
  startLearning: 'ابدأ الآن',
  reviewLesson: 'مراجعة الدرس',
  lockedLessonTitle: 'هذا الدرس مغلق حالياً',
  lockedLessonDesc: 'أكمل الدرس السابق أو التحدي النهائي للوحدة السابقة لفتح هذا الدرس تلقائياً.',
  guestNoticeTitle: 'وضع التصفّح المحلي (ضيف)',
  guestNoticeDesc: 'يمكنك تصفح الدروس وتجربة الأنشطة وحفظ تقدمك على هذا الجهاز فقط. سجّل الدخول لمزامنة التقدم عبر أجهزتك واعتماد نقاط XP والإنجازات في حسابك.',
  guestLocalBadge: 'محفوظ محلياً فقط — غير موثّق سحابياً',
  emptyYearsTitle: 'لم يتم نشر سنوات دراسية بعد',
  emptyYearsDesc: 'سيظهر المحتوى فور قيام إدارة المنصة بتهيئة السنوات الدراسية ونشر المواد المعتمدة من لوحة التحكم.',
  emptySubjectsTitle: 'لا توجد مواد منشورة لهذه السنة بعد',
  emptySubjectsDesc: 'المحتوى الأكاديمي يخضع للمراجعة قبل النشر. سيتم عرض المواد فور اعتمادها ونشرها.',
  emptyPathTitle: 'لم تُضف وحدات أو دروس منشورة لهذه المادة بعد',
  emptyPathDesc: 'سيُبنى المسار التفاعلي تلقائياً بمجرد نشر الوحدات والدروس من منشئ الرحلة.',
  finalChallengeBadge: 'التحدي النهائي للوحدة',
  completedLabel: 'مكتمل',
  currentLabel: 'محطتك الحالية',
  lockedLabel: 'مغلق',
  unitCompletedLabel: 'وحدة مكتملة',
  noAcademicFakeNotice: 'لا يتضمن النظام محتوى طبياً مختلقاً؛ جميع الدروس المنشورة تُضاف وتُراجع من قِبل الإدارة المعتمدة.',
};
