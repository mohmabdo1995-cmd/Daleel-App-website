import { Subject, StudyResource, ArticleItem, VideoItem } from '../types';

export const COLLEGE_INFO = {
  title: "معلومات عن الكلية والمواد الدراسية",
  tagline: "دليلك الشامل لرحلتك الأكاديمية والجامعية",
  image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
  overview: `مرحباً بك في رحلتك الجامعية. هذه المرحلة تعتبر من أهم المراحل التعليمية في حياتك، حيث تجمع بين المعرفة العلمية العميقة والخبرة العملية والبحثية. يتطلب النجاح الأكاديمي الانضباط الذاتي، تنظيم الوقت، والفهم العميق للمواد الأساسية.`,
  creditSystem: `يعتمد النظام الأكاديمي على الساعات المعتمدة (Credit Hours) والنظام السنوي/الفصلي. يتوزع التقييم بين الاختبارات النصفية (Midterm Examinations)، الاختبارات العملية (Practical Exams)، والتقييم المستمر والأنشطة، بالإضافة إلى الاختبار النهائي (Final Examination).`,
  survivalTips: [
    {
      title: "التنظيم والتخطيط اليومي",
      description: "قم بجدولة محاضراتك وساعات المذاكرة اليومية فوراً ولا تترك المواد لتتراكم قبل الامتحانات."
    },
    {
      title: "فهم المصطلحات الأكاديمية (Medical & Academic Terms)",
      description: "ركز في البداية على حفظ وفهم المصطلحات باللغة الإنجليزية مثل Anatomy, Physiology, Biochemistry لأنها اللبنة الأساسية لفهم باقي العلوم."
    },
    {
      title: "المذاكرة من المراجع والمصادر التفاعلية",
      description: "اعتمد على الفيديوهات التوضيحية، الأطلس الطبي، والملخصات المعتمدة إلى جانب المحاضرات الرسمية."
    },
    {
      title: "حساب المعدل التراكمي (GPA)",
      description: "حافظ على معدل مرتفع في السنوات الأولى (Basic Sciences) لأنها تؤثر بشكل كبير على معدلك النهائي."
    }
  ]
};

export const SUBJECTS_DATA: Subject[] = [
  {
    id: 'anatomy',
    nameAr: 'علم التشريح',
    nameEn: 'Anatomy',
    code: 'ANAT-101',
    icon: 'Activity',
    color: 'from-rose-500 to-pink-600',
    image: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=800&q=80',
    description: 'دراسة التركيب البنائي لجسم الإنسان والأعضاء والأنسجة المختلفة والعلاقات المتبادلة بينها.',
    credits: 4,
    overview: 'يُعد علم التشريح Anatomy حجر الزاوية في العلوم الطبية والصحية. يتعلم الطالب من خلاله التراكيب العيانية (Gross Anatomy) والتركيب الدقيق (Histology) وعلم الجنين (Embryology)، مما يمكنه من فهم الموقع التشريحي والعلاقات البنائية لكل عضو في الجسم.',
    keyTopics: [
      'Upper and Lower Limbs (الأطراف العلوية والسفلية)',
      'Thorax and Abdomen (الصدر والبطن)',
      'Head and Neck (الرأس والرقبة)',
      'Neuroanatomy (التشريح العصبي)',
      'General Embryology (علم الجنين العام)'
    ],
    studyTips: [
      'استخدم الأطلس التشريحي المصور (Atlas of Human Anatomy) بشكل دائم.',
      'اربط الفهم النظري بالعينات العملية والجثث (Cadavers) في المشرحة.',
      'ارسم المخططات التشريحية بنفسك لتثبيت المواقع والأعصاب والأوعية الدموية.'
    ],
    recommendedBooks: [
      'Gray\'s Anatomy for Students',
      'Netter\'s Atlas of Human Anatomy',
      'Snell\'s Clinical Anatomy by Regions'
    ],
    lectureTopics: [
      { id: 'anat-1', titleAr: 'مقدمة في المصطلحات التشريحية', titleEn: 'Introduction to Anatomical Terms', duration: '2 ساعة', summary: 'تعريف الوضع التشريحي القياسي والمستويات التشريحية (Sagittal, Coronal, Transverse).' },
      { id: 'anat-2', titleAr: 'تشريح الجهاز الهيكلي', titleEn: 'Skeletal System Anatomy', duration: '3 ساعات', summary: 'دراسة العظام والترابطات المفصلية وأنواع المفاصل في الجسم.' },
      { id: 'anat-3', titleAr: 'تشريح الجهاز العضلي', titleEn: 'Muscular System & Attachments', duration: '3 ساعات', summary: 'المنشأ (Origin)، المغرس (Insertion)، والتعصيب (Innervation) للعضلات الرئيسية.' }
    ]
  },
  {
    id: 'physiology',
    nameAr: 'علم وظائف الأعضاء',
    nameEn: 'Physiology',
    code: 'PHYS-102',
    icon: 'HeartPulse',
    color: 'from-red-500 to-amber-600',
    image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=800&q=80',
    description: 'دراسة الآليات الوظيفية لكافة أجهزة الجسم وكيفية عمل الخلايا والأعضاء للحفاظ على التوازن الداخلي.',
    credits: 4,
    overview: 'يهدف مقرر علم وظائف الأعضاء Physiology إلى تفسير العمليات الحيوية والفيزيائية والكيميائية التي تحدث داخل جسم الإنسان الصحيح. يغطي التوازن الداخلي (Homeostasis)، عمل القلب والأوعية الدموية، التنفس، الإخراج، والنظام العصبي الهرموني.',
    keyTopics: [
      'Cell Physiology and Homeostasis',
      'Cardiovascular System (جهاز الدوران والقلب)',
      'Respiratory Physiology (الجهاز التنفسي)',
      'Renal Physiology (الجهاز البولي والجملة الكلوية)',
      'Endocrinology and Metabolism (الغدد الصماء والتمثيل الغذائي)'
    ],
    studyTips: [
      'افهم المخططات والرسومات البيانية (Flowcharts) بدلاً من الحفظ البصم.',
      'اربط الوظيفة بالتركيب التشريحي لكل عضو.',
      'حل الأسئلة التفاعلية وتجارب المختبر لفهم الضغط والترشيح والإشارات العصبية.'
    ],
    recommendedBooks: [
      'Guyton and Hall Textbook of Medical Physiology',
      'Costanzo Physiology',
      'Ganong\'s Review of Medical Physiology'
    ],
    lectureTopics: [
      { id: 'phys-1', titleAr: 'التوازن الداخلي وآليات التغذية الراجعة', titleEn: 'Homeostasis & Feedback Loops', duration: '2 ساعة', summary: 'التعرف على التغذية الراجعة السلبية والإيجابية وكيفية ضبط بيئة الخلية.' },
      { id: 'phys-2', titleAr: 'ديناميكية عمل القلب', titleEn: 'Cardiac Cycle & Action Potential', duration: '3 ساعات', summary: 'دراسة الدورة القلبية والجهد الفعلي لعضلة القلب وتخطيط القلب (ECG).' },
      { id: 'phys-3', titleAr: 'وظائف الكلية وتبادل الغازات', titleEn: 'Renal Filtration & Respiratory Mechanics', duration: '3 ساعات', summary: 'آليات معدل الترشيح الكبيبي (GFR) والتبادل الغازي في الرئتين.' }
    ]
  },
  {
    id: 'biochemistry',
    nameAr: 'الكيمياء الحيوية',
    nameEn: 'Biochemistry',
    code: 'BIOC-103',
    icon: 'Dna',
    color: 'from-emerald-500 to-teal-600',
    image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80',
    description: 'دراسة الجزيئات الحيوية، التفاعلات الكيميائية، ومسارات الأيض الطاقة داخل الخلية الحية.',
    credits: 3,
    overview: 'تبحث الكيمياء الحيوية Biochemistry في المكونات الكيميائية للخلايا من بروتينات، كربوهيدرات، دهون، وأحماض نووية DNA & RNA. تشمل دراسة مسارات الأيض (Metabolic Pathways) وإنتاج الطاقة (ATP) وعمل الإنزيمات.',
    keyTopics: [
      'Carbohydrate Metabolism (Glycolysis, Krebs Cycle)',
      'Lipid & Amino Acid Metabolism',
      'Enzymes & Kinetics (الإنزيمات وحركيتها)',
      'Molecular Biology & Gene Expression',
      'Hormonal Regulation of Metabolism'
    ],
    studyTips: [
      'ارسم خريطة الأيض (Metabolic Map) لربط حلقة كريبس وباقي المسارات.',
      'ركز على الإنزيمات المحددة للسرعة (Key Regulatory Enzymes).',
      'احفظ الصيغ البنائية والمجموعات الوظيفية المهمة.'
    ],
    recommendedBooks: [
      'Lippincott Illustrated Reviews: Biochemistry',
      'Harper\'s Illustrated Biochemistry',
      'Lehninger Principles of Biochemistry'
    ],
    lectureTopics: [
      { id: 'bioc-1', titleAr: 'تركيب ووظائف البروتينات والإنزيمات', titleEn: 'Protein Structure & Enzyme Catalysis', duration: '2 ساعة', summary: 'أنواع التركيب البروتيني وآلية تثبيط وتنشيط الفعالية الإنزيمية.' },
      { id: 'bioc-2', titleAr: 'تحلل الجلوكوز وإنتاج الطاقة', titleEn: 'Glycolysis & ATP Production', duration: '3 ساعات', summary: 'خطوات مسار تحلل السكر ومحصلة الطاقة في الظروف الهوائية واللاهوائية.' }
    ]
  },
  {
    id: 'microbiology',
    nameAr: 'علم الأحياء الدقيقة',
    nameEn: 'Microbiology',
    code: 'MICR-201',
    icon: 'Bug',
    color: 'from-purple-500 to-indigo-600',
    image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80',
    description: 'دراسة الكائنات المجهرية من بكتيريا، فيروسات، فطريات، وطفيليات واستجابة المناعة ضدها.',
    credits: 3,
    overview: 'يتناول علم الأحياء الدقيقة Microbiology دراسة الكائنات الحية الدقيقة المسببة للأمراض الإنسانية (Medical Pathogens)، بالإضافة إلى علم المناعة (Immunology) الذي يشرح كفاءة الجسم في التصدي للعدوى.',
    keyTopics: [
      'Bacteriology (علم البكتيريا وتصنيفها)',
      'Virology (علم الفيروسات وآلية استنساخها)',
      'Mycology & Parasitology (الفطريات والطفيليات)',
      'Immunology & Antibodies (علم المناعة والأجسام المضادة)',
      'Sterilization and Infection Control'
    ],
    studyTips: [
      'اصنع جداول مقارنة بين البكتيريا موجبة وسالبة الجرام (Gram-positive & Gram-negative).',
      'ركز على الطرق التشخيصية والفحوصات المخبرية (Culture, Staining, PCR).',
      'احفظ الأعراض السريرية المميزة لكل كائن مجهري.'
    ],
    recommendedBooks: [
      'Jawetz, Melnick, & Adelberg\'s Medical Microbiology',
      'Lippincott Illustrated Reviews: Microbiology',
      'Review of Medical Microbiology and Immunology by Levinson'
    ],
    lectureTopics: [
      { id: 'micr-1', titleAr: 'تصنيف البكتيريا وصبغة جرام', titleEn: 'Bacterial Classification & Gram Stain', duration: '2 ساعة', summary: 'الفرق بين الجدار الخلوي للبكتيريا وخطوات التلوين المخبري.' },
      { id: 'micr-2', titleAr: 'استجابة المناعة الفطرية والمكتسبة', titleEn: 'Innate & Adaptive Immunity', duration: '3 ساعات', summary: 'دور الخلايا التائية والبائية والخلايا البلاعم في خطوط الدفاع.' }
    ]
  },
  {
    id: 'pathology',
    nameAr: 'علم الأمراض',
    nameEn: 'Pathology',
    code: 'PATH-202',
    icon: 'Stethoscope',
    color: 'from-blue-600 to-cyan-600',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    description: 'دراسة أسباب الأمراض، الآليات المرضية، والتغيرات النسيجية والوظيفية المصاحبة لها.',
    credits: 4,
    overview: 'يُعتبر علم الأمراض Pathology الجسر الناقل بين العلوم الأساسية والعلوم السريرية. يدرس التكيف الخلوي (Cellular Adaptation)، التهاب الأنسجة (Inflammation)، والتنشؤات الأورامية (Neoplasia).',
    keyTopics: [
      'Cell Injury, Death, and Adaptation',
      'Acute and Chronic Inflammation',
      'Neoplasia and Tumor Biology (الأورام السرطانية)',
      'Hemodynamic Disorders & Thrombus',
      'Systemic Pathology (أمراض الأجهزة)'
    ],
    studyTips: [
      'افهم السلسلة السببية: السبب (Etiology) -> الآلية (Pathogenesis) -> التغير النسيجي (Morphology) -> الأعراض (Clinical Manifestation).',
      'احرص على فحص الشرائح المجهرية (Histopathological Slides) بانتظام.'
    ],
    recommendedBooks: [
      'Robbins & Cotran Pathologic Basis of Disease',
      'Pathoma: Fundamentals of Pathology by Dr. Sattar',
      'Rubin\'s Pathology'
    ],
    lectureTopics: [
      { id: 'path-1', titleAr: 'موت الخلايا والتكيف الخلوي', titleEn: 'Necrosis, Apoptosis & Adaptation', duration: '3 ساعات', summary: 'الأنواع المختلفة للموت الخلوي (Coagulative, Liquefactive) والتكيفات كالضمور والتضخم.' },
      { id: 'path-2', titleAr: 'الالتهاب الحاد والمزمن', titleEn: 'Acute & Chronic Inflammation', duration: '3 ساعات', summary: 'الهجرة الخلوية ووسائط الالتهاب الكيميائية وترميم الأنسجة.' }
    ]
  },
  {
    id: 'pharmacology',
    nameAr: 'علم الأدوية',
    nameEn: 'Pharmacology',
    code: 'PHAR-203',
    icon: 'Pill',
    color: 'from-amber-500 to-orange-600',
    image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=800&q=80',
    description: 'دراسة تأثير الأدوية والمركبات الكيميائية على الجسم وآليات عملها واستخداماتها العلاجية.',
    credits: 4,
    overview: 'يركز مقرر علم الأدوية Pharmacology على جانبين رئيسيين: حركية الدواء (Pharmacokinetics: Absorption, Distribution, Metabolism, Excretion) وتأثير الدواء (Pharmacodynamics: Receptor interaction, Agonist/Antagonist).',
    keyTopics: [
      'Pharmacokinetics & Pharmacodynamics',
      'Autonomic Nervous System Drugs',
      'Cardiovascular Pharmacology',
      'Antimicrobial Agents & Antibiotics',
      'Toxicology and Side Effects'
    ],
    studyTips: [
      'صنف الأدوية في مجموعات (Drug Families) بناءً على آلية العمل (Mechanism of Action).',
      'احفظ الاستطبابات الشائعة (Indications) والآثار الجانبية الخطيرة (Adverse Effects).',
      'اصنع بطاقات استذكار تكرارية (Flashcards) للأسماء العلمية والتجارية.'
    ],
    recommendedBooks: [
      'Lippincott Illustrated Reviews: Pharmacology',
      'Katzung\'s Basic and Clinical Pharmacology',
      'Goodman & Gilman\'s The Pharmacological Basis of Therapeutics'
    ],
    lectureTopics: [
      { id: 'phar-1', titleAr: 'حركية وديناميكية الدواء', titleEn: 'Pharmacokinetics & Receptor Theory', duration: '2 ساعة', summary: 'مفاهيم التوافر الحيوي (Bioavailability) وفترة النصف الحيوية (Half-life).' },
      { id: 'phar-2', titleAr: 'المضادات الحيوية وآلية تصنيفها', titleEn: 'Antibiotics & Mechanisms of Action', duration: '3 ساعات', summary: 'مثبطات الجدار الخلوي، مثبطات تصنيع البروتينات، ومقاومة البكتيريا للأدوية.' }
    ]
  },
  {
    id: 'community-medicine',
    nameAr: 'طب المجتمع',
    nameEn: 'Community Medicine',
    code: 'CMED-301',
    icon: 'Users',
    color: 'from-teal-500 to-cyan-600',
    image: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80',
    description: 'علم الصحة العامة والوقاية من الأمراض ومكافحة الأوبئة والإحصاء الحيوي وتعزيز صحة المجتمع.',
    credits: 3,
    overview: 'يركز طب المجتمع على حماية صحة السكان وتحسينها عبر الوقاية الأولية والثانوية، ودراسة توزيع الأمراض ومحدداتها، وتصميم البرامج الصحية المجتمعية والتطعيمات.',
    keyTopics: [
      'Epidemiology & Study Designs (الوبائيات وتصاميم الدراسات)',
      'Biostatistics & Screening Tests (الإحصاء الحيوي وفحوصات المسح)',
      'Immunization & Communicable Diseases',
      'Environmental & Occupational Health',
      'Primary Health Care & Health Promotion'
    ],
    studyTips: [
      'أتقن معادلات الحساسية والنوعية (Sensitivity & Specificity) والقيمة التنبؤية من خلال أمثلة عملية.',
      'فرّق بين تصاميم الدراسات الوبائية (Cohort, Case-Control, Cross-Sectional) ومؤشرات الخطر لكل منها.',
      'اربط بين طرق انتقال الأمراض المعدية وإجراءات الوقاية والترصد الوبائي.'
    ],
    recommendedBooks: [
      'Park\'s Textbook of Preventive and Social Medicine',
      'Gordis Epidemiology',
      'Oxford Handbook of Public Health Practice'
    ],
    lectureTopics: [
      { id: 'cmed-1', titleAr: 'مقدمة في الوبائيات وتصاميم الدراسات', titleEn: 'Introduction to Epidemiology & Study Designs', duration: '2 ساعة', summary: 'معدلات الحدوث والانتشار، الدراسات التحليلية والوصفية، وأسباب التحيز.' },
      { id: 'cmed-2', titleAr: 'مكافحة الأمراض السارية والتطعيمات', titleEn: 'Communicable Disease Control & Vaccines', duration: '2.5 ساعة', summary: 'سلسلة العدوى، برامج التحصين الوطنية، ومبادئ الترصد والاستجابة للفاشيات.' }
    ]
  },
  {
    id: 'internal-medicine',
    nameAr: 'الطب الباطني',
    nameEn: 'Internal Medicine',
    code: 'IMED-302',
    icon: 'Stethoscope',
    color: 'from-sky-600 to-blue-700',
    image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80',
    description: 'تشخيص وعلاج أمراض البالغين الباطنية في أجهزة القلب والتنفس والهضم والكلى والغدد الصماء.',
    credits: 6,
    overview: 'يمثل الطب الباطني العمود الفقري للممارسة السريرية للبالغين، حيث يجمع بين التاريخ المرضي الدقيق والفحص السريري والتحاليل والصور لتشخيص وتدبير الأمراض الحادة والمزمنة.',
    keyTopics: [
      'Cardiology & Respiratory Medicine (أمراض القلب والجهاز التنفسي)',
      'Gastroenterology & Hepatology (أمراض الهضم والكبد)',
      'Nephrology & Fluid-Electrolyte Balance',
      'Endocrinology & Diabetes Mellitus',
      'Hematology, Rheumatology & Infectious Diseases'
    ],
    studyTips: [
      'ابدأ دائماً بنهج منظم لأخذ التاريخ المرضي (History Taking) والفحص السريري لكل جهاز.',
      'تدرّب على قراءة تخطيط القلب (ECG) وصور الأشعة للصدر وتحليل غازات الدم بشكل دوري.',
      'اربط الأعراض السريرية بالفيزيولوجيا المرضية (Pathophysiology) لتسهيل التشخيص التفريقي.'
    ],
    recommendedBooks: [
      'Davidson\'s Principles and Practice of Medicine',
      'Kumar and Clark\'s Clinical Medicine',
      'Harrison\'s Principles of Internal Medicine'
    ],
    lectureTopics: [
      { id: 'imed-1', titleAr: 'أمراض القلب الإقفارية وفشل القلب', titleEn: 'Ischemic Heart Disease & Heart Failure', duration: '3 ساعات', summary: 'تقييم ألم الصدر، مبادئ قراءة ECG، وخطوط العلاج الحادة والمزمنة.' },
      { id: 'imed-2', titleAr: 'السكري واضطرابات الغدة الدرقية', titleEn: 'Diabetes Mellitus & Thyroid Disorders', duration: '2.5 ساعة', summary: 'معايير التشخيص، المضاعفات الحادة والمزمنة، وخيارات التدبير الدوائي.' }
    ]
  },
  {
    id: 'pediatrics',
    nameAr: 'طب الأطفال',
    nameEn: 'Pediatrics',
    code: 'PEDI-303',
    icon: 'Baby',
    color: 'from-pink-500 to-rose-500',
    image: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=800&q=80',
    description: 'رعاية حديثي الولادة والرضع والأطفال والمراهقين ومتابعة النمو والتطور وتشخيص أمراض الطفولة.',
    credits: 5,
    overview: 'يعنى طب الأطفال بالصحة الجسدية والنفسية والتطورية منذ الولادة وحتى سن المراهقة، مع التركيز على الوقاية والتغذية والتحصينات والتدبير الآمن لأمراض الطفولة الشائعة والطارئة.',
    keyTopics: [
      'Neonatology & Newborn Care (طب حديثي الولادة)',
      'Growth, Development & Nutrition (النمو والتطور والتغذية)',
      'Pediatric Infectious Diseases & Immunizations',
      'Pediatric Respiratory & GI Emergencies',
      'Congenital Disorders & Pediatric Fluid Therapy'
    ],
    studyTips: [
      'احفظ محطات النمو والتطور الحركي واللغوي (Developmental Milestones) عبر جداول عمرية مختصرة.',
      'تدرّب على حساب جرعات الأدوية ومحاليل الإماهة الفموية والوريدية وفق وزن الطفل.',
      'انتبه للاختلافات في العلامات الحيوية الطبيعية بين حديث الولادة والرضيع والطفل الأكبر.'
    ],
    recommendedBooks: [
      'Nelson Essentials of Pediatrics',
      'Illustrated Textbook of Paediatrics (Lissauer)',
      'Oxford Handbook of Paediatrics'
    ],
    lectureTopics: [
      { id: 'pedi-1', titleAr: 'تقييم النمو والتطور والتغذية عند الأطفال', titleEn: 'Growth, Development & Pediatric Nutrition', duration: '2.5 ساعة', summary: 'منحنيات النمو، الرضاعة الطبيعية، سوء التغذية، والتطور العصبي.' },
      { id: 'pedi-2', titleAr: 'الجفاف وطوارئ التنفس عند الرضع', titleEn: 'Dehydration & Pediatric Respiratory Emergencies', duration: '2.5 ساعة', summary: 'تقييم درجات الجفاف، خطط الإماهة، وتدبير الربو والالتهاب الرئوي والخانوق.' }
    ]
  },
  {
    id: 'surgery',
    nameAr: 'الجراحة',
    nameEn: 'Surgery',
    code: 'SURG-304',
    icon: 'Scissors',
    color: 'from-slate-600 to-blue-800',
    image: 'https://images.unsplash.com/photo-1551190822-a9333d879b1f?auto=format&fit=crop&w=800&q=80',
    description: 'مبادئ الجراحة العامة وتدبير الإصابات والبطن الحاد والعناية قبل وأثناء وبعد العمليات الجراحية.',
    credits: 6,
    overview: 'يغطي مقرر الجراحة التشخيص السريري والتدخل الجراحي لأمراض البطن والغدد والثدي والأوعية الدموية والصدمات، إضافةً إلى أسس التعقيم والتئام الجروح ومضاعفات ما بعد الجراحة.',
    keyTopics: [
      'Preoperative & Postoperative Care (العناية قبل وبعد الجراحة)',
      'Acute Abdomen & GI Surgery (البطن الحاد وجراحة الهضم)',
      'Trauma & Shock Management (الصدمات والرضوض)',
      'Hernias, Breast & Endocrine Surgery',
      'Wound Healing, Fluids & Surgical Infections'
    ],
    studyTips: [
      'اربط كل عرض جراحي بالتشريح الموضعي (Surgical Anatomy) لتوقع التشخيص والاختلاطات.',
      'راجع بروتوكول التعامل الأولي مع المصابين (ABCDE Approach) بانتظام.',
      'صنّف مضاعفات ما بعد الجراحة زمنياً (فورية، مبكرة، متأخرة) ليسهل استحضارها في الامتحان.'
    ],
    recommendedBooks: [
      'Bailey & Love\'s Short Practice of Surgery',
      'Sabiston Textbook of Surgery',
      'SRB\'s Manual of Surgery'
    ],
    lectureTopics: [
      { id: 'surg-1', titleAr: 'البطن الحاد والتهاب الزائدة الدودية', titleEn: 'Acute Abdomen & Appendicitis', duration: '3 ساعات', summary: 'التشخيص التفريقي لألم البطن الحاد، علامات الفحص السريري، واستطبابات الجراحة.' },
      { id: 'surg-2', titleAr: 'تدبير الصدمات والإصابات الجراحية', titleEn: 'Shock & Initial Trauma Management', duration: '2.5 ساعة', summary: 'أنواع الصدمة، خطوات التقييم الأولي، والإنعاش بالسوائل ونقل الدم.' }
    ]
  },
  {
    id: 'obstetrics-gynecology',
    nameAr: 'النساء والتوليد',
    nameEn: 'Obstetrics & Gynecology',
    code: 'OBGY-305',
    icon: 'HeartHandshake',
    color: 'from-fuchsia-500 to-purple-600',
    image: '/assets/images/obgyn_cover.jpg',
    description: 'رعاية الحمل والولادة الطبيعية والطارئة وتشخيص وعلاج أمراض الجهاز التناسلي الأنثوي وتنظيم الأسرة.',
    credits: 5,
    overview: 'يجمع هذا المقرر بين التوليد (متابعة الحمل والولادة والنفاس ومضاعفاتها) وأمراض النساء (اضطرابات الدورة، العدوى، العقم، الأورام، والصحة الإنجابية).',
    keyTopics: [
      'Normal Pregnancy & Antenatal Care (متابعة الحمل الطبيعي)',
      'Normal & Abnormal Labor (الولادة الطبيعية والعسرة)',
      'Obstetric Emergencies & Hemorrhage (طوارئ التوليد والنزف)',
      'Menstrual Disorders & Reproductive Endocrinology',
      'Gynecological Infections, Oncology & Contraception'
    ],
    studyTips: [
      'احفظ مراحل الولادة الثلاث ومؤشرات التقدم الطبيعي فيها باستخدام مخطط المخاض (Partograph).',
      'قارن بين أسباب نزف النصف الأول والنصف الثاني من الحمل بطريقة جدولية واضحة.',
      'اربط الدورة الشهرية بالتغيرات الهرمونية في المبيض والرحم لفهم الاضطرابات والوسائل الهرمونية.'
    ],
    recommendedBooks: [
      'Ten Teachers: Obstetrics & Gynaecology',
      'Hacker & Moore\'s Essentials of Obstetrics and Gynecology',
      'DC Dutta\'s Textbook of Obstetrics'
    ],
    lectureTopics: [
      { id: 'obgy-1', titleAr: 'متابعة الحمل وتسمم الحمل', titleEn: 'Antenatal Care & Hypertensive Disorders', duration: '2.5 ساعة', summary: 'الفحوصات الدورية أثناء الحمل، تشخيص ما قبل الإرجاج، وخطط المتابعة الآمنة.' },
      { id: 'obgy-2', titleAr: 'النزف التوليدي وأمراض النساء الشائعة', titleEn: 'Obstetric Hemorrhage & Common Gynecological Cases', duration: '3 ساعات', summary: 'النزف قبل وبعد الولادة، اضطرابات الطمث، ومبادئ الوقاية والفحص المبكر.' }
    ]
  }
];

export const STUDY_RESOURCES: StudyResource[] = [
  {
    id: 'tg-bot',
    title: 'بوت التلجرام الأكاديمي الرسمي',
    subjectId: 'general',
    category: 'telegram',
    description: 'المساعد الذكي لتصفح الكتب، المذكرات، أسئلة السنوات السابقة، والتجميعات الدراسية فورياً عبر التلجرام.',
    link: 'http://t.me/Daleelak_AlJamaei_bot',
    isExternal: true,
    icon: 'Send'
  },
  {
    id: 'res-anatomy-atlas',
    title: 'أطلس التشريح التفاعلي (Interactive Anatomy Atlas)',
    subjectId: 'anatomy',
    category: 'book',
    description: 'نماذج ثلاثية الأبعاد تفاعلية لجميع أعصاب وعظام وعضلات جسم الإنسان.',
    link: 'https://openstax.org/details/books/anatomy-and-physiology-2e',
    isExternal: true,
    icon: 'BookOpen'
  },
  {
    id: 'res-khan-med',
    title: 'سلسلة المحاضرات الطبية والعلوم الحيوية',
    subjectId: 'physiology',
    category: 'video',
    description: 'شروحات مبسطة وشاملة في علم وظائف الأعضاء والكيمياء الحيوية.',
    link: 'https://www.khanacademy.org/science/health-and-medicine',
    isExternal: true,
    icon: 'Video'
  },
  {
    id: 'res-notes-drive',
    title: 'بنك التلخيصات وأسئلة الامتحانات (Question Bank & Summaries)',
    subjectId: 'general',
    category: 'notes',
    description: 'مكتبة شاملة تحتوي على ملفات PDF، أسئلة اختيارات متعددة (MCQs)، وتلخيصات مراجعة قبل الامتحان.',
    link: 'http://t.me/Daleelak_AlJamaei_bot',
    isExternal: true,
    icon: 'FileText'
  }
];

export const DEFAULT_ARTICLES: ArticleItem[] = [
  {
    id: 'art-study-habits',
    title: 'دليلك الشامل لتنظيم وقت المذاكرة والتفوق الأكاديمي',
    subtitle: 'استراتيجيات عملية مجربة لإدارة ساعات الدراسة ومقاومة التشتت اليومي',
    category: 'إرشادات دراسية',
    status: 'published',
    author: 'هيئة الإرشاد الأكاديمي',
    coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80',
    createdAt: '2026-03-01T10:00:00.000Z',
    updatedAt: '2026-03-01T10:00:00.000Z',
    content: `# دليلك الشامل لتنظيم وقت المذاكرة والتفوق الأكاديمي

النجاح في المرحلة الجامعية لا يعتمد فقط على عدد ساعات الجلوس أمام الكتب، بل على **نوعية وفاعلية إدارة الوقت**.

## 1. تقنية بومودورو الأكاديمية (Pomodoro Technique)
- قسّم جلسات المذاكرة إلى فترات مركزة مدتها 25 إلى 30 دقيقة.
- خذ استراحة قصيرة مدتها 5 دقائق لتنشيط الذهن.
- بعد 4 جلسات متتالية، خذ استراحة أطول تتراوح بين 15 إلى 20 دقيقة.

## 2. جدول المراجعة الأسبوعي (Active Recall)
لا تكتفِ بإعادة قراءة المذكرات فقط، بل اختبر نفسك باستمرار:
- حل أسئلة نهاية كل فصل.
- قم بشرح المفهوم لزميل دراسي أو لنفسك بصوت مسموع.
- دوّن النقاط الغامضة لطرحها على أستاذ المادة فوراً.

> "التنظيم هو نصف التفوق الأكاديمي، والمذاكرة اليومية المنتظمة تحميك من ضغط ليلة الامتحان."`
  },
  {
    id: 'art-anatomy-mastery',
    title: 'خارطة طريق إتقان مادة علم التشريح (Human Anatomy)',
    subtitle: 'كيفية التعامل مع المصطلحات اللاتينية، الأطلس التشريحي، والمشرحة',
    category: 'العلوم الأساسية',
    status: 'published',
    author: 'قسم العلوم الطبية',
    coverImage: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1000&q=80',
    createdAt: '2026-03-02T11:00:00.000Z',
    updatedAt: '2026-03-02T11:00:00.000Z',
    content: `# خارطة طريق إتقان مادة علم التشريح (Human Anatomy)

يُعتبر علم التشريح حجر الزاوية لكل طالب في التخصصات الطبية والصحية.

## المفاتيح الذهبية للتفوق في التشريح:
- **الأطلس المصور رفيقك الدائم:** لا تحفظ نصاً تشريحياً دون النظر إلى الصورة ثلاثية الأبعاد المرافقة له.
- **تفكيك المصطلحات:** أغلب الكلمات التشريحية أصلها لاتيني أو إغريقي، فمعرفة المعنى البادئ واللاحق يسهل الحفظ بنسبة 70%.
- **الرسم اليدوي المبسط:** قم برسم مخططات بسيطة للشرايين والأوردة ومسارات الأعصاب لترسيخ الذاكرة المكانية.`
  },
  {
    id: 'art-gpa-strategy',
    title: 'كيف تحسب وتضمن استقرار معدلك التراكمي (GPA)',
    subtitle: 'تأثير الساعات المعتمدة في السنوات التأسيسية وأهمية كل درجة',
    category: 'الإرشاد الأكاديمي',
    status: 'published',
    author: 'وحدة التوجيه الطلابي',
    coverImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80',
    createdAt: '2026-03-03T12:00:00.000Z',
    updatedAt: '2026-03-03T12:00:00.000Z',
    content: `# كيف تحسب وتضمن استقرار معدلك التراكمي (GPA)

المعدل التراكمي هو مقياس أدائك الأكاديمي الإجمالي، ورفعه في الفصول الأولى أسهل بكثير من رفعه لاحقاً.

## نصائح استراتيجية:
1. ركز جهدك الأكبر على المواد ذات الساعات المعتمدة الأعلى (3 و 4 ساعات).
2. استغل حاسبة المعدل التراكمي المدمجة في الموقع لمعرفة الدرجات المطلوبة قبل دخول الامتحانات النهائية.
3. التقييم المستمر والاختبارات الدورية القصيرة (Quizzes) قد تحسم الفارق بين تقدير وآخر.`
  }
];

export const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: 'vid-anatomy-intro',
    title: 'مقدمة شاملة في المصطلحات والمستويات التشريحية (Anatomical Terms)',
    description: 'شرح مبسط وواضح للأوضاع والمستويات التشريحية القياسية والحركات الميدانية لجسم الإنسان.',
    videoUrl: 'https://www.youtube.com/watch?v=uBGl2BujkPQ',
    thumbnailUrl: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=800&q=80',
    duration: '14:20',
    order: 1,
    visible: true,
    fileType: 'video/mp4',
    createdAt: '2026-03-01T10:00:00.000Z'
  },
  {
    id: 'vid-physiology-membrane',
    title: 'شرح فيسيولوجيا الخلية وجهد الغشاء والسيال العصبي (Membrane Potential)',
    description: 'فهم دقيق لانتقال الأيونات عبر الغشاء الخلوي، ومضخة الصوديوم والبوتاسيوم، وجهد الفعل والراحة.',
    videoUrl: 'https://www.youtube.com/watch?v=fHrc2gVvLz4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
    duration: '18:45',
    order: 2,
    visible: true,
    fileType: 'video/mp4',
    createdAt: '2026-03-02T11:00:00.000Z'
  },
  {
    id: 'vid-spaced-repetition',
    title: 'طريقة المذاكرة الفعالة بنظام التكرار المتباعد (Spaced Repetition)',
    description: 'دليل عملي لتثبيت كميات ضخمة من المعلومات والمصطلحات دون نسيان حتى يوم الاختبار.',
    videoUrl: 'https://www.youtube.com/watch?v=Z-zNHHpXoMM',
    thumbnailUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
    duration: '11:30',
    order: 3,
    visible: true,
    fileType: 'video/mp4',
    createdAt: '2026-03-03T12:00:00.000Z'
  }
];
