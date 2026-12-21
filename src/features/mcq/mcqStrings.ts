// Centralized Arabic UI copy for the Interactive MCQ Question Bank ("بنك الأسئلة | MCQ Question Bank")

export const MCQ_STRINGS = {
  sectionTitle: 'بنك الأسئلة',
  sectionSubtitle: 'تدريب طبي تفاعلي بنظام الاختبارات مع مراجعة فورية وشرح الإجابات بعد الإنهاء',
  sectionBadge: 'MCQ Question Bank',

  // Navigation
  backToHome: 'العودة للرئيسية',
  backToSubjects: 'العودة للمواد',
  backToTopics: 'العودة للأجزاء',
  backToSetup: 'العودة للإعدادات',

  // Subjects screen
  chooseSubject: 'اختر المادة',
  chooseSubjectHint: 'اختر المادة الطبية لتصفح الأجزاء المتاحة وبدء اختبار مخصص.',
  searchSubjectsPlaceholder: 'ابحث عن مادة...',
  noSubjectsTitle: 'لا توجد مواد متاحة حالياً',
  noSubjectsSubtitle: 'لم تتم إضافة مواد أو أسئلة إلى بنك الأسئلة بعد. يرجى المحاولة لاحقاً.',
  questionCountLabel: (count: number): string => {
    if (count === 0) return 'لا توجد أسئلة';
    if (count === 1) return 'سؤال واحد';
    if (count === 2) return 'سؤالان';
    if (count <= 10) return `${count} أسئلة`;
    return `${count} سؤالاً`;
  },
  topicCountLabel: (count: number): string => {
    if (count === 0) return 'بدون أجزاء';
    if (count === 1) return 'جزء واحد';
    if (count === 2) return 'جزءان';
    if (count <= 10) return `${count} أجزاء`;
    return `${count} جزءاً`;
  },

  // Topics / Parts screen
  chooseParts: 'اختر الأجزاء',
  choosePartsHint: 'يمكنك اختيار جزء واحد، عدة أجزاء، أو جميع الأجزاء المتاحة.',
  selectAllParts: 'تحديد جميع الأجزاء',
  clearParts: 'إلغاء التحديد',
  selectedPartsCount: (count: number) => `الأجزاء المحددة: ${count}`,
  continueToSetup: 'متابعة إعداد الاختبار',
  noTopicsTitle: 'لا توجد أجزاء متاحة لهذه المادة',
  noTopicsSubtitle: 'لم تتم إضافة أجزاء أو أسئلة ضمن هذه المادة حتى الآن.',

  // Setup screen
  setupTitle: 'إعداد الاختبار',
  setupSubtitle: 'حدد عدد الأسئلة ومستوى الصعوبة قبل البدء.',
  questionCountTitle: 'عدد الأسئلة',
  allAvailableChip: 'الكل المتاح',
  difficultyTitle: 'مستوى الصعوبة',
  difficultyAll: 'الكل',
  difficultyEasy: 'سهل',
  difficultyMedium: 'متوسط',
  difficultyHard: 'صعب',
  availableQuestions: (count: number) => `الأسئلة المتاحة: ${count}`,
  noMatchingDifficultyTitle: 'لا توجد أسئلة مطابقة لاختيارك',
  noMatchingDifficultySubtitle: 'جرّب تغيير مستوى الصعوبة أو تحديد أجزاء إضافية.',
  startQuiz: 'ابدأ الاختبار',
  startingQuiz: 'جاري تجهيز الأسئلة...',
  selectedTopicsSummary: 'الأجزاء المختارة',
  examNote: 'لا تظهر نتيجة الإجابات أثناء الاختبار، وستحصل على النتيجة الكاملة والشرح المفصّل بعد الإنهاء.',

  // Quiz screen
  questionCounter: (current: number, total: number) => `سؤال ${current} من ${total}`,
  previous: 'السابق',
  next: 'السؤال التالي',
  submitQuiz: 'إنهاء الاختبار',
  answeredCount: (answered: number, total: number) => `تمت الإجابة: ${answered}/${total}`,
  keyboardHint: 'اختصارات لوحة المفاتيح: الأرقام 1–4 للاختيار، والأسهم للتنقل.',
  questionStripLabel: 'الانتقال السريع بين الأسئلة',
  unansweredModalTitle: 'تأكيد إنهاء الاختبار',
  unansweredModalBody: (count: number) =>
    count === 1
      ? 'لديك سؤال واحد بدون إجابة. هل تريد مراجعته قبل إنهاء الاختبار؟'
      : count === 2
      ? 'لديك سؤالان بدون إجابة. هل تريد مراجعتهما قبل إنهاء الاختبار؟'
      : `لديك ${count} أسئلة بدون إجابة. هل تريد مراجعتها قبل إنهاء الاختبار؟`,
  reviewBeforeSubmit: 'العودة للأسئلة',
  submitAnyway: 'إنهاء الاختبار الآن',
  noQuestionsFetchedTitle: 'تعذر العثور على أسئلة',
  noQuestionsFetchedSubtitle: 'لم نتمكن من تحميل أسئلة مطابقة حالياً. يرجى المحاولة مرة أخرى.',
  exitQuizConfirmTitle: 'العودة إلى الإعدادات',
  exitQuizConfirmBody: 'العودة الآن ستحتفظ بإعداداتك السابقة لكنها ستُنهي المحاولة الحالية غير المكتملة. هل تريد المتابعة؟',
  exitQuizConfirmAction: 'نعم، العودة للإعدادات',
  stayInQuiz: 'متابعة الاختبار',

  // Results screen
  resultsTitle: 'نتيجة الاختبار',
  scoreLabel: 'نسبتك المئوية',
  correctLabel: 'صحيحة',
  wrongLabel: 'خاطئة',
  unansweredLabel: 'بدون إجابة',
  totalLabel: 'الإجمالي',
  reviewTitle: 'مراجعة الإجابات التفصيلية',
  filterAll: 'الكل',
  filterWrong: 'الخاطئة فقط',
  filterCorrect: 'الصحيحة فقط',
  filterUnanswered: 'بدون إجابة',
  yourAnswer: 'إجابتك',
  correctAnswer: 'الإجابة الصحيحة',
  explanation: 'الشرح',
  notAnsweredText: 'لم تتم الإجابة على هذا السؤال',
  statusCorrect: 'إجابة صحيحة',
  statusWrong: 'إجابة خاطئة',
  statusUnanswered: 'بدون إجابة',
  emptyReviewFilter: 'لا توجد أسئلة ضمن هذا التصنيف.',
  retryWrongOnly: 'أعد الأسئلة الخاطئة فقط',
  restartSameQuiz: 'أعد الاختبار',
  backToSubjectsAction: 'العودة للمواد',

  // Encouraging messages
  scoreExcellent: 'أداء ممتاز جداً! استمر على هذا المستوى الرائع نحو التفوق.',
  scoreVeryGood: 'أداء جيد جداً! خطوات قليلة وتصل للعلامة الكاملة.',
  scoreGood: 'مجهود جيد! راجع الشرح للأسئلة الخاطئة وستلاحظ فرقاً كبيراً.',
  scoreNeedsPractice: 'واصل التدريب ولا تستسلم؛ التحسن يأتي بالاستمرارية والمراجعة.',

  // Loading & errors
  loadingSubjects: 'جاري تحميل بنك الأسئلة...',
  loadingQuestions: 'جاري جلب الأسئلة وتحضير الاختبار...',
  networkErrorTitle: 'تعذر تحميل البيانات',
  networkErrorSubtitle: 'حدث خطأ أثناء الاتصال بقاعدة البيانات. تحقق من اتصال الإنترنت وحاول مرة أخرى.',
  retryButton: 'إعادة المحاولة',
} as const;

export const MCQ_DIFFICULTY_LABELS: Record<'easy' | 'medium' | 'hard', string> = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
};

export const MCQ_OPTION_MARKERS = ['A', 'B', 'C', 'D'] as const;
