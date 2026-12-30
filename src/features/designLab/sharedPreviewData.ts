import nileCampusImg from '../../assets/images/nile_campus_hero_1798605839849.jpg';
import medicalStudyImg from '../../assets/images/medical_study_editorial_1798605839785.jpg';
import lectureHallImg from '../../assets/images/medical_lecture_hall_1798605839817.jpg';

export type ConceptId = 'academic' | 'editorial' | 'app' | 'institutional' | 'modular';
export type PreviewViewport = 'desktop' | 'portrait' | 'landscape';
export type PreviewPage = 'home' | 'subjects' | 'mcq' | 'journey';

export interface ConceptProps {
  viewport: PreviewViewport;
  activePage: PreviewPage;
  onNavigatePage: (page: PreviewPage) => void;
  onShowNotice: (message: string) => void;
}

export const PREVIEW_MEDIA = {
  campusHero: nileCampusImg,
  studyEditorial: medicalStudyImg,
  lectureHall: lectureHallImg,
  logo: '/assets/aistudio/______________42663aaf.svg',
};

export interface ConceptMeta {
  id: ConceptId;
  code: string;
  nameAr: string;
  nameEn: string;
  tagline: string;
  summary: string;
}

export const CONCEPTS_META: ConceptMeta[] = [
  {
    id: 'academic',
    code: 'A',
    nameAr: 'البوابة الأكاديمية',
    nameEn: 'Academic Dashboard',
    tagline: 'هيكل جامعي منظم وشريط جانبي ثابت',
    summary: 'بوابة تعليمية احترافية تركّز على الهرمية المعلوماتية، الجداول الواضحة، والوصول المباشر للمواد والمهام.',
  },
  {
    id: 'editorial',
    code: 'B',
    nameAr: 'المجلة الجامعية',
    nameEn: 'Editorial University',
    tagline: 'تايبوغرافي تحريري ومساحات تنفّس واسعة',
    summary: 'تجربة حديثة قائمة على التخطيط غير المتماثل والخطوط الفاصلة الرقيقة بدلاً من البطاقات المكررة.',
  },
  {
    id: 'app',
    code: 'C',
    nameAr: 'تجربة التطبيق',
    nameEn: 'App-like Experience',
    tagline: 'شريط تبويب سفلي وإحساس تطبيق متكامل',
    summary: 'واجهة موحّدة بين الهاتف وسطح المكتب تركّز على سرعة الإنجاز والاستمرار من آخر نقطة توقفت عندها.',
  },
  {
    id: 'institutional',
    code: 'D',
    nameAr: 'الهوية المؤسسية',
    nameEn: 'Institutional Modern',
    tagline: 'حضور جامعي رسمي وسرد بصري راقٍ',
    summary: 'تصميم يبرز مكانة كلية الطب بجامعة وادي النيل عبر صور معمارية واسعة وتنظيم رسمي للأقسام والأخبار.',
  },
  {
    id: 'modular',
    code: 'E',
    nameAr: 'المعياري الحديث',
    nameEn: 'Modern Modular',
    tagline: 'شرائط عرض متباينة تتجاوز قالب Bento',
    summary: 'تخطيط مرن يمزج بين أقسام بارزة كاملة العرض ومختصرات مدمجة دون الوقوع في نمط الصناديق المتماثلة.',
  },
];

export const STUDENT_SAMPLE = {
  name: 'أحمد محمد الطيب',
  shortName: 'أحمد',
  yearLabel: 'السنة الثالثة · الفصل الخامس',
  gpa: '3.68',
  streakDays: 12,
  xp: 2480,
  completedLessons: 41,
  totalLessons: 77,
  accuracy: 84,
  solvedQuestions: 640,
};

export interface PreviewService {
  id: string;
  label: string;
  shortDesc: string;
  category: 'تعلم' | 'تنظيم' | 'مراجع' | 'مجتمع';
  page?: PreviewPage;
  metric?: string;
}

export const PLATFORM_SERVICES: PreviewService[] = [
  { id: 'journey', label: 'رحلتك في الطب', shortDesc: 'مسار تفاعلي عبر 6 سنوات دراسية و13 نوعاً من التحديات', category: 'تعلم', page: 'journey', metric: '77 درساً' },
  { id: 'mcq', label: 'بنك الأسئلة MCQ', shortDesc: 'اختبارات مخصصة عبر 11 مادة طبية مع مراجعة الأخطاء', category: 'تعلم', page: 'mcq', metric: '11 مادة' },
  { id: 'subjects', label: 'المواد الدراسية', shortDesc: 'ملخصات المحاضرات وتفاصيل المنهج ومراجع كل مقرر', category: 'مراجع', page: 'subjects', metric: '11 مقرراً' },
  { id: 'resources', label: 'المكتبة الرقمية', shortDesc: 'الكتب المعتمدة وقنوات التلجرام الرسمية لكل مادة', category: 'مراجع', page: 'subjects', metric: '48 مرجعاً' },
  { id: 'schedule', label: 'الجدول الدراسي', shortDesc: 'مواعيد المحاضرات والعملي والتذكيرات الأسبوعية', category: 'تنظيم', metric: '4 اليوم' },
  { id: 'dictionary', label: 'المصطلحات الطبية', shortDesc: 'فهرس ثنائي اللغة عربي/إنجليزي لأكثر من 8000 مصطلح', category: 'مراجع', metric: '8,000+' },
  { id: 'videos', label: 'المكتبة المرئية', shortDesc: 'شروحات مرئية منتقاة لمقررات العلوم الأساسية والسريرية', category: 'تعلم', metric: '126 فيديو' },
  { id: 'articles', label: 'المقالات الأكاديمية', shortDesc: 'إرشادات المذاكرة والتحضير للامتحانات ومراجعات الدفعة', category: 'مجتمع', metric: '34 مقالاً' },
  { id: 'innova', label: 'جمعية INNOVA', shortDesc: 'فعاليات الجمعية الطلابية والمبادرات البحثية والعلمية', category: 'مجتمع', metric: 'فعاليتان' },
  { id: 'gpa', label: 'حاسبة المعدل', shortDesc: 'حساب المعدل الفصلي والتراكمي وفق نظام الكلية', category: 'تنظيم', metric: 'GPA' },
  { id: 'pomodoro', label: 'مؤقت بومودورو', shortDesc: 'جلسات تركيز مقننة لتنظيم وقت المذاكرة اليومية', category: 'تنظيم', metric: '25 د' },
  { id: 'admin', label: 'لوحة الإدارة', shortDesc: 'إدارة المحتوى والمصادر والدروس لمشرفي المنصة', category: 'تنظيم', metric: '#admin' },
];

export interface PreviewSubject {
  id: string;
  nameAr: string;
  nameEn: string;
  year: string;
  lectures: number;
  questions: number;
  progress: number;
  nextTopic: string;
  category: 'أساسية' | 'سريرية';
}

export const PREVIEW_SUBJECTS: PreviewSubject[] = [
  { id: 'anatomy', nameAr: 'علم التشريح', nameEn: 'Anatomy', year: 'السنة 1–2', lectures: 42, questions: 320, progress: 78, nextTopic: 'Brachial Plexus & Axilla', category: 'أساسية' },
  { id: 'physiology', nameAr: 'وظائف الأعضاء', nameEn: 'Physiology', year: 'السنة 1–2', lectures: 38, questions: 290, progress: 64, nextTopic: 'Cardiac Cycle & Pressure Loops', category: 'أساسية' },
  { id: 'biochemistry', nameAr: 'الكيمياء الحيوية', nameEn: 'Biochemistry', year: 'السنة 1–2', lectures: 31, questions: 215, progress: 52, nextTopic: 'Glycolysis & TCA Regulation', category: 'أساسية' },
  { id: 'pathology', nameAr: 'علم الأمراض', nameEn: 'Pathology', year: 'السنة 3', lectures: 36, questions: 410, progress: 45, nextTopic: 'Acute vs Chronic Inflammation', category: 'سريرية' },
  { id: 'microbiology', nameAr: 'الأحياء الدقيقة', nameEn: 'Microbiology', year: 'السنة 3', lectures: 29, questions: 260, progress: 60, nextTopic: 'Gram-Positive Cocci Overview', category: 'سريرية' },
  { id: 'pharmacology', nameAr: 'علم الأدوية', nameEn: 'Pharmacology', year: 'السنة 3', lectures: 34, questions: 340, progress: 39, nextTopic: 'Autonomic Cholinergic Agonists', category: 'سريرية' },
  { id: 'community', nameAr: 'طب المجتمع', nameEn: 'Community Medicine', year: 'السنة 3', lectures: 18, questions: 145, progress: 71, nextTopic: 'Epidemiological Study Designs', category: 'سريرية' },
];

export interface PreviewLecture {
  id: string;
  time: string;
  title: string;
  subjectEn: string;
  hall: string;
  doctor: string;
  type: 'محاضرة' | 'عملي' | 'مراجعة';
}

export const TODAY_LECTURES: PreviewLecture[] = [
  { id: 'l1', time: '08:30', title: 'آليات الالتهاب الحاد والمزمن', subjectEn: 'Pathology', hall: 'المدرج الرئيسي A', doctor: 'د. صلاح عثمان', type: 'محاضرة' },
  { id: 'l2', time: '10:15', title: 'المضادات الكولينية وتطبيقاتها السريرية', subjectEn: 'Pharmacology', hall: 'قاعة 204', doctor: 'د. مروة عبدالرحمن', type: 'محاضرة' },
  { id: 'l3', time: '12:30', title: 'تشريح الضفيرة العضدية — جلسة تطبيقية', subjectEn: 'Anatomy Lab', hall: 'معمل التشريح 1', doctor: 'د. عادل محجوب', type: 'عملي' },
  { id: 'l4', time: '15:00', title: 'مناقشة حالات Gram-Positive Cocci', subjectEn: 'Microbiology', hall: 'قاعة 108', doctor: 'د. سلمى إبراهيم', type: 'مراجعة' },
];

export interface PreviewAnnouncement {
  id: string;
  date: string;
  source: string;
  title: string;
  excerpt: string;
}

export const UNIVERSITY_ANNOUNCEMENTS: PreviewAnnouncement[] = [
  {
    id: 'a1',
    date: '29 ديسمبر',
    source: 'شؤون الطلاب',
    title: 'إعلان جدول الامتحانات النصفية للفصل الدراسي الخامس',
    excerpt: 'تم رفع النسخة المعتمدة من مواعيد الامتحانات النظرية والعملية مع توزيع القاعات لجميع المجموعات.',
  },
  {
    id: 'a2',
    date: '27 ديسمبر',
    source: 'رحلتك في الطب',
    title: 'إضافة 13 نمطاً تفاعلياً جديداً لتحديات الفهم السريري',
    excerpt: 'تتضمن التحديثات أسئلة الترتيب التشريحي، مطابقة الأعراض، وتحليل السيناريوهات القصيرة ضمن مسار المراجعة.',
  },
  {
    id: 'a3',
    date: '24 ديسمبر',
    source: 'جمعية INNOVA',
    title: 'ورشة البحث العلمي وقراءة الأوراق الطبية لطلاب السنوات الأساسية',
    excerpt: 'التسجيل مفتوح لطلاب السنة الأولى حتى الثالثة يوم الخميس في مدرج الكلية الرئيسي.',
  },
];

export interface PreviewArticle {
  id: string;
  readTime: string;
  category: string;
  title: string;
  summary: string;
  author: string;
}

export const FEATURED_ARTICLES: PreviewArticle[] = [
  {
    id: 'ar1',
    readTime: '6 دقائق قراءة',
    category: 'منهجية المذاكرة',
    title: 'كيف تبني خريطة مراجعة عملية لمادة الباثولوجي قبل الامتحان النصفي؟',
    summary: 'منهجية عملية للربط بين المظهر النسيجي والأعراض السريرية وتقليل الحفظ المجرّد باستخدام حالات بنك الأسئلة.',
    author: 'هيئة التحرير الأكاديمي',
  },
  {
    id: 'ar2',
    readTime: '4 دقائق قراءة',
    category: 'العلوم الأساسية',
    title: 'مقارنة مرجعية سريعة لمستقبلات الجهاز العصبي الذاتي وتأثيرات الأدوية',
    summary: 'ملخص مرتّب يجمع مستقبلات M وN وألفا وبيتا مع أهم التطبيقات الدوائية المتكررة في اختبارات MCQ.',
    author: 'د. مازن الفاتح · دفعة 2024',
  },
  {
    id: 'ar3',
    readTime: '5 دقائق قراءة',
    category: 'دليل الطالب',
    title: 'الاستفادة من التكرار المتباعد وفهرس المصطلحات الطبية في السنة الأولى',
    summary: 'خطوات بسيطة لبناء رصيد مصطلحات متين مبكراً دون استنزاف ساعات المذاكرة الأساسية.',
    author: 'جمعية INNOVA العلمية',
  },
];

export interface JourneyNodeSample {
  id: string;
  unit: string;
  title: string;
  activityCount: number;
  xp: number;
  status: 'done' | 'current' | 'locked';
  typeSummary: string;
}

export const JOURNEY_NODES_SAMPLE: JourneyNodeSample[] = [
  { id: 'j1', unit: 'الوحدة 1', title: 'مقدمة في مستويات الجسم التشريحية', activityCount: 6, xp: 80, status: 'done', typeSummary: 'قراءة · مطابقة · اختيار' },
  { id: 'j2', unit: 'الوحدة 1', title: 'مفاصل الطرف العلوي وحركيتها', activityCount: 7, xp: 95, status: 'done', typeSummary: 'تصنيف · ترتيب · حالة قصيرة' },
  { id: 'j3', unit: 'الوحدة 2', title: 'الضفيرة العضدية وإصابات الأعصاب', activityCount: 8, xp: 120, status: 'current', typeSummary: 'تحديد تشريحي · سلسلة قرارات' },
  { id: 'j4', unit: 'الوحدة 2', title: 'الشرايين والأوردة السطحية والعميقة', activityCount: 6, xp: 100, status: 'locked', typeSummary: 'مراجعة تتابعية · بنك أخطاء' },
  { id: 'j5', unit: 'الوحدة 3', title: 'التطبيق السريري للكسور الشائعة', activityCount: 9, xp: 140, status: 'locked', typeSummary: 'تشخيص تفريقي · اختبار شامل' },
];

export interface ComparisonRow {
  criterion: string;
  academic: string;
  editorial: string;
  app: string;
  institutional: string;
  modular: string;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'الجودة البصرية والتميّز',
    academic: 'عالية — رصانة واضحة وتركيز وظيفي',
    editorial: 'ممتازة — هوية فنية ومجالية نادرة عربياً',
    app: 'عالية — نظيفة ومألوفة وسلسة',
    institutional: 'ممتازة — هيبة أكاديمية تليق بكلية طب',
    modular: 'مرتفعة جداً — إيقاع بصري حديث ومتنوع',
  },
  {
    criterion: 'وضوح التنقّل',
    academic: 'ممتاز (الأفضل لـ 12+ خدمة)',
    editorial: 'جيد (يعتمد على الفهرس والروابط)',
    app: 'ممتاز جداً على الجوال',
    institutional: 'جيد جداً للزوار والطلاب الجدد',
    modular: 'ممتاز — مسارات مباشرة ومجمّعة',
  },
  {
    criterion: 'سهولة الاستخدام اليومي',
    academic: 'عالية — كل شيء في متناول اليد',
    editorial: 'متوسطة إلى عالية — مثالي للقراءة',
    app: 'ممتازة — أسرع وصول بإبهام اليد',
    institutional: 'جيدة — أكثر ملاءمة للاستكشاف',
    modular: 'ممتازة — يوازن بين العرض والفعل',
  },
  {
    criterion: 'تجربة الهاتف (Portrait / Landscape)',
    academic: 'جيدة (تتطلب قائمة جانبية منسدلة)',
    editorial: 'جيدة جداً مع تبسيط الأعمدة',
    app: 'الأفضل على الإطلاق',
    institutional: 'جيدة مع تدرج طولي أنيق',
    modular: 'ممتازة بفضل الشرائط المرنة',
  },
  {
    criterion: 'تجربة سطح المكتب',
    academic: 'الأفضل لكثافة المعلومات والجداول',
    editorial: 'ممتازة — تشبه المنصات العالمية',
    app: 'جيدة لكنها أضيق في الإحساس',
    institutional: 'ممتازة مع صور بانورامية رحبة',
    modular: 'ممتازة ومتوازنة العرض',
  },
  {
    criterion: 'ملاءمة منصة طبية جامعية',
    academic: 'مرتفعة جداً (بوابة طالب حقيقية)',
    editorial: 'مناسبة للمقالات والأدلة أكثر',
    app: 'مرتفعة جداً للاستخدام المتكرر',
    institutional: 'مثالية لواجهة الجامعة الرسمية',
    modular: 'مرتفعة جداً وتخدم كل الأنماط',
  },
  {
    criterion: 'القابلية للتوسّع مستقبلاً',
    academic: 'الأعلى — تستوعب أقساماً جديدة بلا تزاحم',
    editorial: 'متوسطة — تحتاج تنسيقاً دقيقاً لكل قسم',
    app: 'متوسطة (التبويب السفلي محدود بـ 5 خانات)',
    institutional: 'جيدة مع إضافة صفحات فرعية',
    modular: 'عالية — إضافة شريط جديد سهلة',
  },
  {
    criterion: 'تعقيد التنفيذ والصيانة',
    academic: 'منخفض إلى متوسط',
    editorial: 'متوسط (يتطلب ضبط الخطوط والمسافات)',
    app: 'متوسط (إدارة حالتَي جوال/ديسكتوب)',
    institutional: 'منخفض إلى متوسط',
    modular: 'متوسط',
  },
];
