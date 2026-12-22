import {
  actDiagram,
  actFlashcards,
  actMatching,
  actOrdering,
  actQuiz,
  actReading,
  actTrueFalse,
  JourneySeedBundle,
  makeLesson,
  makePart,
  VERIFIED_MEDICAL_DIAGRAMS,
} from './journeyDiagrams';

/**
 * Existing published subjects in Year 1 (preserved — NOT overwritten):
 * - Anatomy:      subj-anatomy-ankqp (existing Unit 1: part-introduction-to-anatomy-ter09)
 * - Physiology:   subj-physiology-b5s10
 * - Biochemistry: subj-biochemistry-1176r
 *
 * Official Curriculum Scope: Semester 2 (Year 1)
 */
const Y1 = 'year-1';
const ANAT_Y1 = 'subj-anatomy-ankqp';
const PHYS_Y1 = 'subj-physiology-b5s10';
const BIO_Y1 = 'subj-biochemistry-1176r';

export const YEAR1_JOURNEY_SEED: JourneySeedBundle = {
  subjects: [], // All 3 subjects already exist in year-1 — we never duplicate them!
  parts: [
    // ---- ANATOMY (Sem 2: General Embryology + Upper Limb; starts at order 2) ----
    makePart({
      id: 'part-y1-anat-gen-embryo',
      yearId: Y1,
      subjectId: ANAT_Y1,
      titleAr: 'علم الأجنة العام',
      titleEn: 'General Embryology',
      description: 'مراحل تكوين الأمشاج، الإخصاب، الانقسام، الانغراس، وتكوّن الطبقات الجرثومية الثلاث والأغشية الجنينية.',
      order: 2,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y1-anat-upper-limb',
      yearId: Y1,
      subjectId: ANAT_Y1,
      titleAr: 'تشريح الطرف العلوي',
      titleEn: 'Upper Limb',
      description: 'العظام، المفاصل، الضفيرة العضدية، الإمداد الشرياني والوريدي، ومجاميع عضلات الطرف العلوي واليد.',
      order: 3,
      xpBonus: 50,
      requirePreviousPart: true,
    }),

    // ---- PHYSIOLOGY (Sem 2: General Physiology) ----
    makePart({
      id: 'part-y1-phys-intro-fluid',
      yearId: Y1,
      subjectId: PHYS_Y1,
      titleAr: 'مدخل إلى الفسيولوجي وسوائل الجسم',
      titleEn: 'Introduction to Physiology & Body Fluids',
      description: 'مفهوم الاستتباب الداخلي (Homeostasis)، آليات التغذية الراجعة، وتوزيع الماء والشوارد عبر الغشاء الخلوي.',
      order: 1,
      xpBonus: 35,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y1-phys-excitable',
      yearId: Y1,
      subjectId: PHYS_Y1,
      titleAr: 'الأنسجة القابلة للاستثارة',
      titleEn: 'Excitable Tissue',
      description: 'جهد الراحة وجهد الفعل العصبي، انتقال السيال في المشبك، وانقباض العضلات الهيكلية والملساء.',
      order: 2,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y1-phys-ans',
      yearId: Y1,
      subjectId: PHYS_Y1,
      titleAr: 'الجهاز العصبي الذاتي',
      titleEn: 'Autonomic Nervous System',
      description: 'المقارنة الوظيفية بين الجهاز الودي ونظير الودي، النواقل العصبية، والمستقبلات الكولينية والأدرينرجية.',
      order: 3,
      xpBonus: 35,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y1-phys-temp-metab',
      yearId: Y1,
      subjectId: PHYS_Y1,
      titleAr: 'تنظيم الحرارة ومعدل الأيض',
      titleEn: 'Temperature & Metabolic Rate',
      description: 'معدل الأيض الأساسي (BMR)، آليات اكتساب وفقدان الحرارة، ودور الوطاء في تنظيم حرارة الجسم والحمى.',
      order: 4,
      xpBonus: 35,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y1-phys-haematology',
      yearId: Y1,
      subjectId: PHYS_Y1,
      titleAr: 'فسيولوجيا الدم',
      titleEn: 'Haematology',
      description: 'مكونات الدم، تكون كريات الدم، الهيموغلوبين، فصائل الدم، وآليات الإرقاء وتخثر الدم.',
      order: 5,
      xpBonus: 45,
      requirePreviousPart: true,
    }),

    // ---- BIOCHEMISTRY (Sem 2) ----
    makePart({
      id: 'part-y1-bio-intro-ph',
      yearId: Y1,
      subjectId: BIO_Y1,
      titleAr: 'مدخل إلى الكيمياء الحيوية والتوازن الحمضي القاعدي',
      titleEn: 'Introduction to Biochemistry, pH & Buffers',
      description: 'أسس الروابط الحيوية، الماء، الرقم الهيدروجيني، معادلة Henderson-Hasselbalch، والأنظمة الدارئة.',
      order: 1,
      xpBonus: 35,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y1-bio-carb-lipid',
      yearId: Y1,
      subjectId: BIO_Y1,
      titleAr: 'كيمياء الكربوهيدرات والليبيدات',
      titleEn: 'Carbohydrate & Lipid Chemistry',
      description: 'تصنيف السكريات الأحادية والثنائية والمتعددة، الأحماض الدهنية، الدهون الثلاثية والفوسفوليبيدات والكوليسترول.',
      order: 2,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y1-bio-aa-prot-nuc',
      yearId: Y1,
      subjectId: BIO_Y1,
      titleAr: 'كيمياء الأحماض الأمينية والبروتينات والنيوكليوتيدات',
      titleEn: 'Amino Acids, Protein & Nucleotide Chemistry',
      description: 'الخصائص الكيميائية للأحماض الأمينية، مستويات بنية البروتين، القواعد النيتروجينية وتركيب DNA وRNA.',
      order: 3,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y1-bio-enz-vit',
      yearId: Y1,
      subjectId: BIO_Y1,
      titleAr: 'الإنزيمات والفيتامينات',
      titleEn: 'Enzymes & Vitamins',
      description: 'آلية عمل الإنزيمات، حركية Michaelis-Menten، أنواع التثبيط، وتصنيف الفيتامينات الذائبة في الماء والدهون.',
      order: 4,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
  ],
  lessons: [
    // ==================== ANATOMY Y1: GENERAL EMBRYOLOGY ====================
    makeLesson({
      id: 'les-y1-anat-emb-1',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-gen-embryo',
      titleAr: 'تكوين الأمشاج والإخصاب',
      titleEn: 'Gametogenesis & Fertilization',
      summary: 'تتبع خطوات تكوين الحيوان المنوي والبويضة، ومراحل الإخصاب داخل أمبولة قناة فالوب.',
      order: 1,
      references: ['Langman’s Medical Embryology — Gametogenesis & First Week of Development'],
      activities: [
        actReading('emb1-read', 'مراحل تكوين الأمشاج وموقع الإخصاب', [
          { kind: 'heading', text: 'الانقسام الاختزالي (Meiosis)' },
          { kind: 'paragraph', text: 'يهدف تكوين الأمشاج إلى خفض عدد الكروموسومات من ثنائي المجموعة (46، 2n) إلى أحادي المجموعة (23، 1n) لضمان استعادة العدد الصحيح بعد الإخصاب.' },
          { kind: 'list', items: [
            'تتوقف البويضة الأولية في الطور التمهيدي الأول حتى البلوغ، ثم تتوقف البويضة الثانوية في الطور الاستوائي الثاني ولا تكمل الانقسام إلا عند الإخصاب.',
            'يحدث الإخصاب غالباً في منطقة الأمبولة (Ampulla) من قناة فالوب خلال 24 ساعة من الإباضة.',
            'التفاعل الأكروسومي يسمح للحيوان المنوي باختراق المنطقة الشفافة (Zona pellucida).',
          ]},
          { kind: 'callout', text: 'ينتج عن الإخصاب 3 نتائج حاسمة: استعادة العدد الثنائي (46 كروموسوماً)، تحديد الجنس الصبغي، وبدء الانقسام الفتيلي (Cleavage).' },
        ]),
        actOrdering(
          'emb1-ord',
          'رتّب مراحل الإخصاب والتطور الأول',
          'رتّب الأحداث التالية من لحظة الإخصاب حتى تكوّن التوتية (Morula):',
          [
            'التكيّف (Capacitation) والتفاعل الأكروسومي لاختراق المنطقة الشفافة',
            'اندماج غشاء الحيوان المنوي مع غشاء البويضة وتفاعل القشرة لمنع تعدد النطاف',
            'استكمال الانقسام الاختزالي الثاني للبويضة وتكوّن اللاقحة (Zygote)',
            'سلسلة انقسامات فتيلية (Cleavage) وتكوّن التوتية (Morula) عند نحو 16 خلية',
          ],
          'يكتمل تفاعل القشرة فوراً لمنع دخول حيوان منوي ثانٍ، ثم تتشكل اللاقحة وتنقسم دون زيادة الحجم الكلي حتى مرحلة التوتية.'
        ),
        actFlashcards('emb1-fc', 'بطاقات استذكار الأسبوع الأول', [
          ['Ampulla of uterine tube', 'الموقع الأكثر شيوعاً لحدوث الإخصاب الطبيعي.', 'الجزء الأوسع من قناة فالوب'],
          ['Zona pellucida', 'غلاف بروتيني سكري يحيط بالبويضة ويمنع الانغراس المبكر داخل القناة.', ''],
          ['Morula', 'كتلة من نحو 16 خلية (Blastomeres) تتشكل في اليوم الثالث بعد الإخصاب.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-anat-emb-2',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-gen-embryo',
      titleAr: 'الكيسة الأريمية والانغراس والأسبوع الثاني',
      titleEn: 'Blastocyst, Implantation & Bilaminar Disc',
      summary: 'التعرّف على مكونات الكيسة الأريمية، الانغراس في بطانة الرحم، وتكوّن القرص الجنيني ثنائي الطبقات.',
      order: 2,
      references: ['Langman’s Medical Embryology — Week 2: Bilaminar Germ Disc'],
      activities: [
        actDiagram(
          'emb2-diag',
          'أجزاء الكيسة الأريمية (Blastocyst)',
          VERIFIED_MEDICAL_DIAGRAMS.blastocyst,
          'Blastocyst diagram showing trophoblast, inner cell mass, and blastocoel',
          [
            { x: 50, y: 18, label: 'Trophoblast (الأرومة المغذية)', explanation: 'الطبقة الخارجية التي تتمايز إلى Cytotrophoblast وSyncytiotrophoblast وتشارك في تكوين المشيمة وإفراز هرمون hCG.' },
            { x: 50, y: 38, label: 'Inner Cell Mass / Embryoblast (الكتلة الخلوية الداخلية)', explanation: 'تتمايز في الأسبوع الثاني إلى Epiblast وHypoblast اللتين تشكّلان القرص الجنيني ثنائي الطبقات.' },
            { x: 50, y: 65, label: 'Blastocoel (الجوف الأريمي)', explanation: 'التجويف المملوء بالسائل داخل الكيسة الأريمية ويسمح بانغراس القطب الجنيني.' },
          ]
        ),
        actTrueFalse(
          'emb2-tf',
          'مفهوم شائع حول هرمون الحمل',
          'تُفرز طبقة الـ Syncytiotrophoblast هرمون موجّه الغدد التناسلية المشيمائي البشري (hCG) الذي يحافظ على الجسم الأصفر.',
          true,
          'صحيح؛ إفراز hCG من الأرومة المغذية المخلوية يُبقي الجسم الأصفر نشطاً لإفراز البروجسترون خلال الأشهر الأولى.'
        ),
        actReading('emb2-read', 'قاعدة الرقم 2 في الأسبوع الثاني', [
          { kind: 'table', tableHeaders: ['المكوّن الأصلي', 'الطبقتان الناتجتان'], tableRows: [
            ['Trophoblast', 'Cytotrophoblast + Syncytiotrophoblast'],
            ['Embryoblast', 'Epiblast + Hypoblast'],
            ['Extraembryonic mesoderm', 'Somatic + Splanchnic layers'],
            ['التجاويف الجنينية', 'Amniotic cavity + Yolk sac'],
          ]},
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-anat-emb-3',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-gen-embryo',
      titleAr: 'تكوّن المعيدة والطبقات الجرثومية الثلاث والأغشية',
      titleEn: 'Gastrulation, Trilaminar Disc & Fetal Membranes',
      summary: 'كيف تتحول طبقتا القرص إلى الأديم الظاهر والمتوسط والباطن مع أبرز مشتقات كل طبقة.',
      order: 3,
      references: ['Langman’s Medical Embryology — Third Week: Trilaminar Germ Disc'],
      activities: [
        actReading('emb3-read', 'الخط البدائي (Primitive Streak) وتمايز الطبقات', [
          { kind: 'paragraph', text: 'تبدأ عملية تكوّن المعيدة (Gastrulation) في الأسبوع الثالث بظهور الخط البدائي على سطح الـ Epiblast. تهاجر خلايا الـ Epiblast عبره لتولّد الطبقات الجرثومية الثلاث: Ectoderm وMesoderm وEndoderm.' },
          { kind: 'callout', text: 'الحبل الظهري (Notochord) يعمل كمحفّز رئيسي (Primary Inductor) لتشكيل الصفيحة العصبية (Neural plate) فوقه في عملية Neurulation.' },
        ]),
        actMatching('emb3-match', 'طابق الطبقة الجرثومية مع مشتقاتها الأساسية', [
          ['Ectoderm (الأديم الظاهر)', 'البشرة، الجهاز العصبي المركزي والمحيطي (Neural tube & crest)'],
          ['Paraxial Mesoderm (Somites)', 'الفقرات، العضلات الهيكلية، وأدمة الجلد (Sclerotome/Myotome/Dermatome)'],
          ['Intermediate Mesoderm', 'الجهاز البولي ومعظم الجهاز التناسلي'],
          ['Endoderm (الأديم الباطن)', 'ظهارة الجهاز الهضمي والتنفسي والغدد الملحقة بهما'],
        ]),
        actQuiz('emb3-qc', 'تحقق من فهم تكوّن المعيدة', [
          {
            prompt: 'أي مما يلي ينشأ بشكل أساسي من خلايا القمة العصبية (Neural Crest)؟',
            options: ['العقد الشوكية ولب الكظر', 'بطانة الأمعاء الدقيقة', 'العضلة القلبية', 'الهيكل العظمي المحوري للفقرات'],
            correctIndex: 0,
            explanation: 'خلايا القمة العصبية (Neural crest) تُكوّن العقد الحسية والذاتية، خلايا شوان، لب الكظر، الخلايا الصباغية، ومعظم غضاريف وعظام الوجه.',
          },
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-anat-emb-final',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-gen-embryo',
      titleAr: 'التحدي النهائي: علم الأجنة العام',
      titleEn: 'Final Challenge: General Embryology',
      summary: 'اختبار ختامي متكامل لمفاهيم الأسابيع الثلاثة الأولى من التطور الجنيني.',
      order: 4,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Langman’s Medical Embryology'],
      activities: [
        actQuiz('emb-fin-qc', 'اختبار إتقان علم الأجنة العام', [
          {
            prompt: 'في أي يوم تقريباً يكتمل تكوّن القرص الجنيني ثلاثي الطبقات (Gastrulation)؟',
            options: ['الأسبوع الأول', 'الأسبوع الثاني', 'الأسبوع الثالث', 'الأسبوع الثامن'],
            correctIndex: 2,
            explanation: 'تحدث عملية Gastrulation وظهور الخط البدائي خلال الأسبوع الثالث من التطور الجنيني.',
          },
          {
            prompt: 'أي بنية تنشأ من الـ Epiblast عبر الهجرة في الخط البدائي وتشكّل المحور الهيكلي الأول للجنين؟',
            options: ['Trophoblast', 'Notochord', 'Zona pellucida', 'Polar body'],
            correctIndex: 1,
            explanation: 'الحبل الظهري (Notochord) يتشكل خلال الأسبوع الثالث ويحدد المحور الطولي للجنين ويحفّز تكوّن الأنبوب العصبي.',
          },
          {
            prompt: 'الانغراس الطبيعي للكيسة الأريمية يحدث عادة في:',
            options: ['أمبولة قناة فالوب', 'عنق الرحم الداخلي', 'الجدار الخلفي أو الأمامي العلوي لجسم الرحم', 'المبيض مباشرة'],
            correctIndex: 2,
            explanation: 'الموضع الطبيعي للانغراس هو بطانة الجزء العلوي من جسم الرحم (عادة الجدار الخلفي).',
          },
        ], 70),
      ],
    }),

    // ==================== ANATOMY Y1: UPPER LIMB ====================
    makeLesson({
      id: 'les-y1-anat-ul-1',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-upper-limb',
      titleAr: 'عظام الطرف العلوي وحزام الكتف',
      titleEn: 'Osteology of the Upper Limb',
      summary: 'الترقوة ولوح الكتف والعضد والكعبرة والزند وعظام الرسغ واليد وعلاقتها السريرية بالكسور.',
      order: 1,
      references: ['Moore’s Clinically Oriented Anatomy — Upper Limb', 'Gray’s Anatomy for Students'],
      activities: [
        actDiagram(
          'ul1-diag',
          'التعرّف على عظام الطرف العلوي الرئيسية',
          VERIFIED_MEDICAL_DIAGRAMS.upperLimbBones,
          'Human arm bones diagram showing clavicle, scapula, humerus, radius, and ulna',
          [
            { x: 50, y: 28, label: 'Humerus (عظم العضد)', explanation: 'يرتبط رأسه بجوف الحق (Glenoid cavity) وتلتف حول عنقه الجراحي الأعصاب الإبطية (Axillary nerve).' },
            { x: 40, y: 63, label: 'Radius (الكعبرة)', explanation: 'العظم الوحشي للساعد في الوضع التشريحي ويحمل الجزء الأكبر من حمل الرسغ.' },
            { x: 60, y: 63, label: 'Ulna (الزند)', explanation: 'العظم الإنسي للساعد ويشكل المفصل الرئيسي مع بكرة العضد عند المرفق.' },
          ]
        ),
        actFlashcards('ul1-fc', 'المعالم العظمية عالية الأهمية السريرية', [
          ['Surgical neck of humerus', 'العصب المعرّض للإصابة عند كسره هو Axillary nerve (فقدان الإحساس فوق الدالية وضعف التبعيد 15°-90°).', ''],
          ['Radial groove (Spiral groove)', 'العصب المار فيها هو Radial nerve؛ كسر منتصف العضد يسبب هبوط الرسغ (Wrist drop).', ''],
          ['Medial epicondyle', 'يمر خلفه Ulnar nerve مباشرة ويمكن جسه سريرياً في هذه المنطقة.', ''],
          ['Scaphoid fracture', 'أكثر عظام الرسغ عرضة للكسر عند السقوط على يد ممدودة مع خطر النخر اللاوعائي.', ''],
        ]),
        actTrueFalse(
          'ul1-tf',
          'الوصلة العظمية الوحيدة',
          'تُعد الترقوة (Clavicle) الوصلة العظمية الوحيدة التي تربط الطرف العلوي بالهيكل المحوري.',
          true,
          'صحيح؛ تتمفصل الترقوة إنسياً مع قبضة القص (Sternoclavicular joint) ووحشياً مع الأخرم.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-anat-ul-2',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-upper-limb',
      titleAr: 'الضفيرة العضدية وإصاباتها السريرية',
      titleEn: 'Brachial Plexus & Nerve Injuries',
      summary: 'تنظيم جذور وجذوع وانقسامات وحبال وفروع الضفيرة العضدية (C5–T1).',
      order: 2,
      references: ['Moore’s Clinically Oriented Anatomy — Brachial Plexus'],
      activities: [
        actDiagram(
          'ul2-diag',
          'خريطة الضفيرة العضدية (Roots → Trunks → Divisions → Cords → Branches)',
          VERIFIED_MEDICAL_DIAGRAMS.brachialPlexus,
          'Diagram of the brachial plexus showing roots, trunks, divisions, cords, and terminal branches',
          [
            { x: 18, y: 40, label: 'Roots (C5–T1)', explanation: 'الفروع الأمامية للأعصاب الشوكية الرقبية من C5 إلى T1 وتخرج بين العضلتين الأخمعيتين.' },
            { x: 35, y: 38, label: 'Trunks (الجذوع)', explanation: 'الجذع العلوي (C5–C6)، الأوسط (C7)، والسفلي (C8–T1).' },
            { x: 64, y: 42, label: 'Cords (الحبال)', explanation: 'تسمى نسبة لعلاقتها بالجزء الثاني من الشريان الإبطي: وحشي وإنسي وخلفي.' },
            { x: 84, y: 50, label: 'Terminal Branches', explanation: 'الأعصاب الطرفية الخمسة: Musculocutaneous, Axillary, Radial, Median, Ulnar.' },
          ]
        ),
        actOrdering(
          'ul2-ord',
          'رتّب مستويات الضفيرة العضدية من النخاع نحو الطرف',
          'اختر الترتيب التشريحي الصحيح (Robert Taylor Drinks Cold Beer):',
          [
            'الجذور (Roots: C5–T1)',
            'الجذوع (Trunks: Upper, Middle, Lower)',
            'الانقسامات (Divisions: Anterior & Posterior)',
            'الحبال (Cords: Lateral, Medial, Posterior)',
            'الفروع الطرفية (Terminal Branches)',
          ],
          'تتجمع الجذور لتشكيل الجذوع فوق الترقوة، وتنقسم الانقسامات خلف الترقوة، بينما تحيط الحبال بالشريان الإبطي.'
        ),
        actMatching('ul2-match', 'طابق الإصابة العصبية مع العلامة السريرية', [
          ['Erb-Duchenne palsy (C5–C6)', 'وضعية يد النادل (Waiter’s tip)'],
          ['Klumpke palsy (C8–T1)', 'مخلب اليد (Claw hand) مع احتمال متلازمة هورنر'],
          ['Long thoracic nerve injury', 'جناح الكتف (Winged scapula)'],
          ['Radial nerve injury at mid-shaft', 'هبوط الرسغ (Wrist drop)'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-anat-ul-3',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-upper-limb',
      titleAr: 'مجاميع العضلات والإمداد الوعائي للطرف العلوي',
      titleEn: 'Muscular Compartments & Vessels',
      summary: 'التعصيب القياسي لحجيرات العضد والساعد واليد، ومسار الشريان الإبطي والعضدي والكعبري والزندي.',
      order: 3,
      references: ['Gray’s Anatomy for Students — Upper Limb'],
      activities: [
        actReading('ul3-read', 'قاعدة التعصيب الأساسية لحجيرات الطرف العلوي', [
          { kind: 'table', tableHeaders: ['الحجيرة / المنطقة', 'العصب المسؤول غالباً'], tableRows: [
            ['الحجيرة الأمامية للعضد (Biceps, Brachialis)', 'Musculocutaneous nerve'],
            ['الحجيرة الخلفية للعضد والساعد (Extensors)', 'Radial nerve'],
            ['الحجيرة الأمامية للساعد (Flexors)', 'Median nerve (عدا FCU ونصف FDP ← Ulnar)'],
            ['معظم عضلات اليد الداخلية', 'Ulnar nerve (عدا LOAF ← Median)'],
          ]},
          { kind: 'callout', text: 'تذكّر قاعدة LOAF للأعصاب المعصّبة من Median nerve داخل اليد: Lumbricals 1 & 2, Opponens pollicis, Abductor pollicis brevis, Flexor pollicis brevis.' },
        ]),
        actFlashcards('ul3-fc', 'المفاصل والأقواس الوعائية', [
          ['Axillary artery boundaries', 'يمتد من الحافة الخارجية للضلع الأول حتى الحافة السفلية للعضلة المدورة الكبرى (Teres major).', ''],
          ['Cubital fossa (من الوحشي إلى الإنسي)', 'TAN: Tendon of biceps → Brachial Artery → Median Nerve.', ''],
          ['Superficial palmar arch', 'يتشكل أساساً من استمرار الشريان الزندي (Ulnar artery).', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-anat-ul-final',
      yearId: Y1,
      subjectId: ANAT_Y1,
      partId: 'part-y1-anat-upper-limb',
      titleAr: 'التحدي النهائي: تشريح الطرف العلوي',
      titleEn: 'Final Challenge: Upper Limb Anatomy',
      summary: 'تقييم شامل للعظام والضفيرة العضدية والعضلات والإمداد الوعائي للطرف العلوي.',
      order: 4,
      isFinalChallenge: true,
      xpReward: 45,
      references: ['Moore’s Clinically Oriented Anatomy'],
      activities: [
        actQuiz('ul-fin-qc', 'أسئلة الإتقان للطرف العلوي', [
          {
            prompt: 'أي عصب يغذّي معظم عضلات اليد الداخلية المسؤولة عن الحركات الدقيقة؟',
            options: ['Axillary nerve', 'Musculocutaneous nerve', 'Ulnar nerve', 'Radial nerve'],
            correctIndex: 2,
            explanation: 'يعصّب العصب الزندي جميع عضلات اليد الداخلية تقريباً باستثناء عضلات مجموعة LOAF التي يعصّبها Median nerve.',
          },
          {
            prompt: 'متلازمة النفق الرسغي (Carpal tunnel syndrome) تنجم عن انضغاط أي عصب؟',
            options: ['Ulnar nerve', 'Median nerve', 'Radial nerve', 'Suprascapular nerve'],
            correctIndex: 1,
            explanation: 'يمر العصب الأوسط (Median nerve) داخل النفق الرسغي مع أوتار عضلات الثني، وانضغاطه يسبب خَدَراً في الأصابع الثلاثة ونصف الوحشية.',
          },
          {
            prompt: 'أي حبل (Cord) من الضفيرة العضدية يعطي العصبين الإبطي والكعبري؟',
            options: ['Lateral cord', 'Medial cord', 'Posterior cord', 'Upper trunk'],
            correctIndex: 2,
            explanation: 'الحبل الخلفي (Posterior cord) يعطي العصبين الطرفيين Axillary وRadial.',
          },
        ], 70),
      ],
    }),

    // ==================== PHYSIOLOGY Y1: INTRO & BODY FLUIDS ====================
    makeLesson({
      id: 'les-y1-phys-if-1',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-intro-fluid',
      titleAr: 'الاستتباب الداخلي وآليات التغذية الراجعة',
      titleEn: 'Homeostasis & Feedback Mechanisms',
      summary: 'كيف يحافظ الجسم على ثبات بيئته الداخلية عبر التغذية الراجعة السلبية والإيجابية.',
      order: 1,
      references: ['Guyton and Hall Textbook of Medical Physiology — Functional Organization'],
      activities: [
        actReading('pif1-read', 'مبادئ الاستتباب الداخلي', [
          { kind: 'heading', text: 'الفرق بين التغذية الراجعة السلبية والإيجابية' },
          { kind: 'list', items: [
            'التغذية الراجعة السلبية (Negative Feedback): تعاكس التغيّر الأولي لإعادة المتغيّر لنقطة الضبط (مثل تنظيم الضغط الشرياني وسكر الدم وحرارة الجسم).',
            'التغذية الراجعة الإيجابية (Positive Feedback): تضخّم التغيّر الأولي حتى تكتمل العملية (مثل تخثر الدم ومنعكس فيرغسون أثناء الولادة وذروة جهد الفعل).',
          ]},
        ]),
        actMatching('pif1-match', 'طابق المثال الفسيولوجي مع نوع التغذية الراجعة', [
          ['تنظيم ضغط الدم عبر مستقبلات الضغط', 'تغذية راجعة سلبية'],
          ['دخول الصوديوم السريع أثناء زوال الاستقطاب', 'تغذية راجعة إيجابية'],
          ['إفراز الأوكسيتوسين أثناء المخاض', 'تغذية راجعة إيجابية'],
          ['تنظيم إفراز هرمون TSH وT3/T4', 'تغذية راجعة سلبية'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-if-2',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-intro-fluid',
      titleAr: 'حجيرات سوائل الجسم والنقل عبر الغشاء',
      titleEn: 'Body Fluid Compartments & Membrane Transport',
      summary: 'قاعدة 60–40–20 لتوزيع الماء، تركيب الشوارد، والنقل السلبي والنشط عبر الغشاء البلازمي.',
      order: 2,
      references: ['Guyton and Hall — Body Fluid Compartments', 'Ganong’s Review of Medical Physiology'],
      activities: [
        actDiagram(
          'pif2-diag',
          'بنية الغشاء الخلوي والنقل عبره',
          VERIFIED_MEDICAL_DIAGRAMS.cellMembrane,
          'Detailed diagram of the cell membrane phospholipid bilayer and transport proteins',
          [
            { x: 30, y: 45, label: 'Phospholipid Bilayer', explanation: 'طبقة ثنائية من الفوسفوليبيدات محبة للماء في الخارج وكارهة للماء في الداخل تسمح بمرور المواد الذائبة في الدهون.' },
            { x: 58, y: 48, label: 'Transmembrane Protein Channel', explanation: 'قنوات وبروتينات ناقلة تتحكم بمرور الأيونات والجزيئات القطبية كالصوديوم والبوتاسيوم والجلوكوز.' },
            { x: 45, y: 20, label: 'Glycoproteins / Glycocalyx', explanation: 'تسهم في التعرّف الخلوي والالتصاق واستقبال الإشارات.' },
          ]
        ),
        actReading('pif2-read', 'توزيع ماء الجسم (لرجل بوزن 70 كجم)', [
          { kind: 'table', tableHeaders: ['الحجيرة', 'نسبة وزن الجسم', 'الحجم التقريبي'], tableRows: [
            ['ماء الجسم الكلي (TBW)', '60%', '42 لتر'],
            ['السائل داخل الخلايا (ICF)', '40%', '28 لتر (الغني بـ K+ وMg2+ وPO4)'],
            ['السائل خارج الخلايا (ECF)', '20%', '14 لتر (الغني بـ Na+ وCl- وHCO3-)'],
            ['البلازما (جزء من ECF)', '≈ 4.5–5%', '≈ 3 لتر'],
          ]},
        ]),
        actTrueFalse(
          'pif2-tf',
          'الأيون الرئيسي خارج الخلايا',
          'البوتاسيوم (K+) هو الكاتيون الرئيسي في السائل خارج الخلايا (ECF).',
          false,
          'خطأ؛ الصوديوم (Na+ ≈ 140 mEq/L) هو الكاتيون الرئيسي خارج الخلايا، بينما البوتاسيوم (K+ ≈ 140–150 mEq/L) هو الرئيسي داخل الخلايا.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-if-final',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-intro-fluid',
      titleAr: 'التحدي النهائي: أسس الفسيولوجي وسوائل الجسم',
      titleEn: 'Final Challenge: Physiology Foundations & Fluids',
      summary: 'اختبار ختامي للاستتباب وحجيرات الماء وآليات النقل الغشائي.',
      order: 3,
      isFinalChallenge: true,
      xpReward: 35,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('pif-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما الحجم التقريبي للسائل داخل الخلايا (ICF) في شخص بالغ وزنه 70 كجم؟',
            options: ['3 لترات', '14 لتراً', '28 لتراً', '42 لتراً'],
            correctIndex: 2,
            explanation: 'يمثّل ICF نحو 40% من وزن الجسم (0.4 × 70 = 28 لتراً).',
          },
          {
            prompt: 'مضخة الصوديوم-بوتاسيوم (Na+/K+ ATPase) تنقل في كل دورة:',
            options: ['3 Na+ للداخل و2 K+ للخارج', '3 Na+ للخارج و2 K+ للداخل', '2 Na+ للخارج و3 K+ للداخل', '2 Na+ للداخل و2 K+ للخارج'],
            correctIndex: 1,
            explanation: 'تُخرج المضخة 3 أيونات صوديوم وتُدخل أيونَي بوتاسيوم باستخدام ATP، مما يجعلها مضخة مولّدة للجهد (Electrogenic).',
          },
        ], 70),
      ],
    }),

    // ==================== PHYSIOLOGY Y1: EXCITABLE TISSUE ====================
    makeLesson({
      id: 'les-y1-phys-exc-1',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-excitable',
      titleAr: 'جهد الغشاء وجهد الفعل العصبي',
      titleEn: 'Resting Membrane & Action Potential',
      summary: 'آلية توليد جهد الفعل، العتبة، وقانون الكل أو العدم، وفترة الجموح.',
      order: 1,
      references: ['Guyton and Hall — Membrane Potentials and Action Potentials'],
      activities: [
        actDiagram(
          'pexc1-diag',
          'منحنى جهد الفعل العصبي (Action Potential)',
          VERIFIED_MEDICAL_DIAGRAMS.actionPotential,
          'Action potential curve showing depolarization, overshoot, repolarization, and hyperpolarization',
          [
            { x: 30, y: 72, label: 'Threshold (العتبة)', explanation: 'عند الوصول لنحو -55 mV تفتح قنوات Na+ المبوبة بالجهد بشكل انفجاري.' },
            { x: 42, y: 20, label: 'Depolarization & Peak', explanation: 'تدفق سريع لـ Na+ إلى داخل الخلية يرفع الجهد نحو +35 mV.' },
            { x: 58, y: 55, label: 'Repolarization', explanation: 'تتعطل قنوات Na+ وتفتح قنوات K+ البطيئة لخروج البوتاسيوم وإعادة الاستقطاب.' },
            { x: 74, y: 83, label: 'Hyperpolarization', explanation: 'تأخر إغلاق قنوات K+ يهبط بالجهد مؤقتاً تحت مستوى الراحة.' },
          ]
        ),
        actOrdering(
          'pexc1-ord',
          'رتّب مراحل جهد الفعل العصبي',
          'رتّب الخطوات التالية بالتسلسل الفسيولوجي الصحيح:',
          [
            'جهد الراحة الغشائي (≈ -70 mV)',
            'تنبيه يصل إلى عتبة الإثارة (≈ -55 mV)',
            'فتح قنوات Na+ السريعة ودخول الصوديوم (زوال الاستقطاب)',
            'تعطيل قنوات Na+ وفتح قنوات K+ لخروجه (إعادة الاستقطاب)',
            'فرط استقطاب مؤقت ثم عودة لجهد الراحة عبر Na+/K+ ATPase',
          ],
          'دخول Na+ يرفع الجهد، ثم خروج K+ يعيد السالبية الداخلية وتستقر النسبة الأيونية بفضل مضخة الصوديوم-بوتاسيوم.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-exc-2',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-excitable',
      titleAr: 'انقباض العضلات الهيكلية والملساء',
      titleEn: 'Skeletal & Smooth Muscle Contraction',
      summary: 'تركيب الساركومير، نظرية الخيوط المنزلقة، واقتران الاستثارة بالانقباض.',
      order: 2,
      references: ['Guyton and Hall — Contraction of Skeletal Muscle'],
      activities: [
        actDiagram(
          'pexc2-diag',
          'وحدة الانقباض العضلي (Sarcomere)',
          VERIFIED_MEDICAL_DIAGRAMS.sarcomere,
          'Diagram of a sarcomere showing Z-disc, A-band, I-band, H-zone, actin, and myosin',
          [
            { x: 15, y: 50, label: 'Z-disc (قرص Z)', explanation: 'يمثّل حدود الساركومير وترتبط به خيوط الأكتين الرفيعة.' },
            { x: 50, y: 20, label: 'A-band (الحزمة الداكنة)', explanation: 'طول خيوط الميوسين الكامل — لا يتغير طولها أثناء الانقباض.' },
            { x: 50, y: 55, label: 'H-zone', explanation: 'منطقة الميوسين فقط وتضيق أو تختفي أثناء الانقباض.' },
          ]
        ),
        actFlashcards('pexc2-fc', 'بطاقات سريعة للعضلات', [
          ['Troponin C', 'المكوّن الذي يرتبط بأيونات الكالسيوم (Ca2+) في العضلات الهيكلية لإزاحة التروبوميوسين.', ''],
          ['Calmodulin', 'بديل التروبونين في العضلات الملساء؛ يرتبط بـ Ca2+ لتنشيط MLCK.', ''],
          ['Rigor mortis', 'تيبّس العضلات بعد الوفاة نتيجة نفاد ATP اللازم لفصل رؤوس الميوسين عن الأكتين.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-exc-final',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-excitable',
      titleAr: 'التحدي النهائي: الأنسجة القابلة للاستثارة',
      titleEn: 'Final Challenge: Excitable Tissue',
      summary: 'تقييم جهد الفعل والوصل العصبي العضلي والانقباض.',
      order: 3,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('pexc-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أثناء انقباض العضلة الهيكلية، أي جزء من الساركومير يبقى طوله ثابتاً تماماً؟',
            options: ['I-band', 'H-zone', 'A-band', 'المسافة بين قرصي Z'],
            correctIndex: 2,
            explanation: 'تنزلق خيوط الأكتين فوق الميوسين دون تقصير أي منهما، لذا يبقى طول A-band (طول الميوسين) ثابتاً.',
          },
          {
            prompt: 'فترة الجموح المطلقة (Absolute Refractory Period) تنتج أساساً بسبب:',
            options: ['استمرار تعطيل بوابات التعطيل في قنوات Na+', 'نقص أيونات الكالسيوم بالدم', 'زيادة نشاط مضخة الصوديوم', 'تدمير غلاف الميالين'],
            correctIndex: 0,
            explanation: 'طالما كانت قنوات Na+ في حالة Inactivation لا يمكن توليد جهد فعل جديد مهما كان المنبّه قوياً.',
          },
        ], 70),
      ],
    }),

    // ==================== PHYSIOLOGY Y1: ANS ====================
    makeLesson({
      id: 'les-y1-phys-ans-1',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-ans',
      titleAr: 'الودي ونظير الودي والمستقبلات',
      titleEn: 'Sympathetic, Parasympathetic & Receptors',
      summary: 'مقارنة المنشأ والنواقل العصبية وأبرز تأثيرات المستقبلات الأدرينرجية والكولينية.',
      order: 1,
      references: ['Ganong’s Review of Medical Physiology — Autonomic Nervous System'],
      activities: [
        actReading('pans1-read', 'المقارنة الأساسية بين قسمي الجهاز العصبي الذاتي', [
          { kind: 'table', tableHeaders: ['المعيار', 'الودي (Sympathetic)', 'نظير الودي (Parasympathetic)'], tableRows: [
            ['المنشأ الشوكي', 'صدري قطني (T1–L2)', 'قحفي عجزي (CN III, VII, IX, X + S2–S4)'],
            ['الناقل قبل العقدي', 'Acetylcholine (Nicotinic)', 'Acetylcholine (Nicotinic)'],
            ['الناقل بعد العقدي', 'Norepinephrine (عدا الغدد العرقية: ACh)', 'Acetylcholine (Muscarinic)'],
          ]},
        ]),
        actMatching('pans1-match', 'طابق المستقبل مع تأثيره الرئيسي', [
          ['Alpha-1 (α1)', 'انقباض الأوعية الدموية وتوسيع حدقة العين (Mydriasis)'],
          ['Beta-1 (β1)', 'زيادة معدل وقوة انقباض القلب وإفراز الرينين'],
          ['Beta-2 (β2)', 'توسيع القصبات الهوائية واسترخاء العضلات الملساء الرحمية'],
          ['Muscarinic (M3)', 'زيادة إفرازات الغدد وتقبّض حدقة العين وتقبّض القصبات'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-ans-final',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-ans',
      titleAr: 'التحدي النهائي: الجهاز العصبي الذاتي',
      titleEn: 'Final Challenge: Autonomic Nervous System',
      summary: 'اختبار تطبيقات المستقبلات الأدرينرجية والكولينية.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 35,
      references: ['Guyton and Hall — Autonomic Nervous System'],
      activities: [
        actQuiz('pans-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما الناقل العصبي المُفرز بعد العقدة نحو الغدد العرقية الإكرينية؟',
            options: ['Norepinephrine', 'Acetylcholine', 'Dopamine', 'Serotonin'],
            correctIndex: 1,
            explanation: 'رغم أنها معصّبة بألياف ودية (Sympathetic)، فإن الناقل النهائي للغدد العرقية هو Acetylcholine عبر مستقبلات مسكارينية.',
          },
          {
            prompt: 'أي مستقبل يؤدي تنبيهه إلى توسيع القصبات الهوائية؟',
            options: ['α1', 'β1', 'β2', 'M3'],
            correctIndex: 2,
            explanation: 'تنبيه مستقبلات β2 يؤدي إلى استرخاء العضلات الملساء للقصبات الهوائية وتوسيعها.',
          },
        ], 70),
      ],
    }),

    // ==================== PHYSIOLOGY Y1: TEMP & METABOLIC RATE ====================
    makeLesson({
      id: 'les-y1-phys-tm-1',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-temp-metab',
      titleAr: 'تنظيم الحرارة ومعدل الأيض الأساسي (BMR)',
      titleEn: 'Thermoregulation & Basal Metabolic Rate',
      summary: 'مفهوم BMR والعوامل المؤثرة فيه، ومسارات فقد الحرارة، ودور الوطاء الأمامي والخلفي.',
      order: 1,
      references: ['Guyton and Hall — Body Temperature Regulation & Metabolic Rate'],
      activities: [
        actReading('ptm1-read', 'مركز التنظيم الحراري وطرق فقد الحرارة', [
          { kind: 'list', items: [
            'الوطاء الأمامي (Anterior hypothalamus): مركز تبديد الحرارة (التعرّق وتوسيع الأوعية الجلدية).',
            'الوطاء الخلفي (Posterior hypothalamus): مركز حفظ وإنتاج الحرارة (الارتعاش وتضييق الأوعية الجلدية).',
            'طرق فقد الحرارة: الإشعاع (Radiation ~60%)، التوصيل (Conduction)، الحمل (Convection)، والتبخر (Evaporation — الوسيلة الوحيدة إذا كانت حرارة الجو أعلى من الجلد).',
          ]},
        ]),
        actTrueFalse(
          'ptm1-tf',
          'الهرمون الرئيسي لرفع الأيض الأساسي',
          'يزيد هرمون الثيروكسين (T3/T4) معدل الأيض الأساسي (BMR) عن طريق رفع استهلاك الأكسجين وتنشيط Na+/K+ ATPase.',
          true,
          'صحيح؛ هرمونات الغدة الدرقية من أهم محددات معدل الأيض الأساسي في الجسم.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-tm-final',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-temp-metab',
      titleAr: 'التحدي النهائي: الحرارة والأيض',
      titleEn: 'Final Challenge: Temperature & Metabolism',
      summary: 'اختبار ختامي لتنظيم الحرارة وآلية الحمى.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 35,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('ptm-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما الوسيلة الوحيدة لفقد الحرارة عندما تكون حرارة المحيط أعلى من حرارة الجلد؟',
            options: ['الإشعاع', 'التوصيل', 'الحمل الحراري', 'التبخر (التعرق)'],
            correctIndex: 3,
            explanation: 'عندما يكون الجو أدفأ من الجلد يكتسب الجسم حرارة بالإشعاع والتوصيل والحمل، ويصبح التبخر الوسيلة الوحيدة لفقدها.',
          },
          {
            prompt: 'تحدث الحمى (Fever) نتيجة ارتفاع نقطة الضبط في الوطاء بتأثير:',
            options: ['PGE2 المحفَّز بالسيتوكينات مثل IL-1 وIL-6', 'انخفاض الأدرينالين', 'نقص الثيروكسين', 'تنبيه العصب المبهم'],
            correctIndex: 0,
            explanation: 'ترفع السيتوكينات المسبّبة للحمى إنتاج PGE2 في الوطاء، مما يرفع نقطة الضبط الحراري (Set point).',
          },
        ], 70),
      ],
    }),

    // ==================== PHYSIOLOGY Y1: HAEMATOLOGY ====================
    makeLesson({
      id: 'les-y1-phys-hem-1',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-haematology',
      titleAr: 'تكوّن خلايا الدم وفصائل الدم',
      titleEn: 'Hematopoiesis & Blood Groups',
      summary: 'سلسلة تكوين الكريات الحمراء والبيضاء والصفائح، ودور الإريثروبويتين، ونظام ABO وRh.',
      order: 1,
      references: ['Guyton and Hall — Red Blood Cells, Blood Types & Hemostasis'],
      activities: [
        actDiagram(
          'phem1-diag',
          'مسار تكوّن خلايا الدم (Hematopoiesis)',
          VERIFIED_MEDICAL_DIAGRAMS.hematopoiesis,
          'Simplified hematopoiesis diagram showing multipotent hematopoietic stem cell differentiating into myeloid and lymphoid lineages',
          [
            { x: 50, y: 12, label: 'Hematopoietic Stem Cell', explanation: 'الخلية الجذعية متعددة القدرات في نخاع العظم الأحمر وتنتج جميع سلالات الدم.' },
            { x: 30, y: 45, label: 'Myeloid Progenitor', explanation: 'تنتج الكريات الحمراء والصفائح والعدلات والحمضات والقعدات والوحيدات.' },
            { x: 70, y: 45, label: 'Lymphoid Progenitor', explanation: 'تنتج الخلايا اللمفاوية B وT والخلايا القاتلة الطبيعية NK.' },
          ]
        ),
        actFlashcards('phem1-fc', 'بطاقات سريعة في أمراض وفصائل الدم', [
          ['Erythropoietin (EPO)', 'هرمون تفرزه الكلى (أساساً) عند نقص الأكسجة لتحفيز إنتاج الكريات الحمراء.', ''],
          ['Universal RBC donor', 'فصيلة O سلبي (O-) لخلوها من مستضدات A وB وD.', ''],
          ['Universal Plasma donor', 'فصيلة AB لخلو بلازماها من الأجسام المضادة ضد A وB.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-hem-2',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-haematology',
      titleAr: 'الإرقاء وشلال التخثر',
      titleEn: 'Hemostasis & Coagulation Cascade',
      summary: 'خطوات وقف النزف الأولي والثانوي وانحلال الخثرة.',
      order: 2,
      references: ['Guyton and Hall — Hemostasis and Blood Coagulation'],
      activities: [
        actOrdering(
          'phem2-ord',
          'رتّب مراحل الإرقاء الدموي (Hemostasis)',
          'رتّب الأحداث المتتالية بعد إصابة الوعاء الدموي:',
          [
            'تشنّج وعائي موضعي (Vascular spasm)',
            'تكوّن سدادة الصفائح الدموية (Platelet plug)',
            'تفعيل شلال التخثر وتكوين شبكة الفيبرين (Fibrin clot)',
            'انكماش الخثرة ثم انحلالها لاحقاً بالبلازمين (Fibrinolysis)',
          ],
          'تبدأ العملية سريعاً بتشنج الوعاء وسدادة الصفائح، ثم تثبَّت الخثرة بالفيبرين غير الذائب.'
        ),
        actMatching('phem2-match', 'طابق العامل أو الفحص مع دوره', [
          ['Vitamin K', 'ضروري لتخليق عوامل التخثر II, VII, IX, X وبروتين C وS'],
          ['PT / INR', 'تقييم المسار الخارجي (Extrinsic pathway) ومراقبة الوارفارين'],
          ['aPTT', 'تقييم المسار الداخلي (Intrinsic pathway) ومراقبة الهيبارين'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-phys-hem-final',
      yearId: Y1,
      subjectId: PHYS_Y1,
      partId: 'part-y1-phys-haematology',
      titleAr: 'التحدي النهائي: فسيولوجيا الدم',
      titleEn: 'Final Challenge: Haematology',
      summary: 'اختبار ختامي لمكونات الدم وفصائله وتخثره.',
      order: 3,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('phem-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما العضو الرئيسي المسؤول عن إفراز الإريثروبويتين (EPO) في البالغين؟',
            options: ['الطحال', 'الكلى', 'الغدة الدرقية', 'البنكرياس'],
            correctIndex: 1,
            explanation: 'تنتج الكلى نحو 90% من هرمون EPO استجابة لنقص الأكسجة (Hypoxia).',
          },
          {
            prompt: 'أي فحص مخبري يُستخدم لمراقبة فعالية العلاج بالهيبارين غير المجزأ (UFH)؟',
            options: ['PT / INR', 'aPTT', 'Bleeding time', 'ESR'],
            correctIndex: 1,
            explanation: 'يعمل الهيبارين عبر تنشيط Antithrombin III الذي يثبط عوامل المسار الداخلي ويطيل زمن aPTT.',
          },
        ], 70),
      ],
    }),

    // ==================== BIOCHEMISTRY Y1: INTRO & pH/BUFFER ====================
    makeLesson({
      id: 'les-y1-bio-ph-1',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-intro-ph',
      titleAr: 'الماء والرقم الهيدروجيني والأنظمة الدارئة',
      titleEn: 'Water, pH, Buffers & Henderson-Hasselbalch',
      summary: 'أساسيات الكيمياء الحيوية ومعادلة التوازن الحمضي القاعدي وأهم دارئ في الدم.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry', 'Harper’s Illustrated Biochemistry'],
      activities: [
        actReading('bph1-read', 'معادلة Henderson-Hasselbalch', [
          { kind: 'callout', text: 'pH = pKa + log ([A−] / [HA]) — عندما يتساوى تركيز القاعدة المرافقة مع الحمض يكون pH = pKa وتصل السعة الدارئة لأقصاها.' },
          { kind: 'list', items: [
            'الرقم الهيدروجيني الطبيعي للدم الشرياني: 7.35 – 7.45.',
            'النظام الدارئ الرئيسي خارج الخلايا: البيكربونات (HCO3− / H2CO3) وتنظمه الرئتان (CO2) والكليتان (HCO3−).',
            'الأنظمة الدارئة داخل الخلايا: البروتينات (خاصة الهيموغلوبين) والفوسفات.',
          ]},
        ]),
        actTrueFalse(
          'bph1-tf',
          'الفعالية القصوى للدارئ',
          'يعمل المحلول الدارئ بأعلى كفاءة عندما يكون pH المحلول بعيداً بمقدار ±3 وحدات عن قيمة pKa.',
          false,
          'خطأ؛ يكون المحلول الدارئ أكثر فعالية عندما يكون pH ضمن مدى pKa ± 1.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-bio-ph-final',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-intro-ph',
      titleAr: 'التحدي النهائي: التوازن الحمضي القاعدي',
      titleEn: 'Final Challenge: pH & Buffers',
      summary: 'اختبار ختامي لمفاهيم الأس الهيدروجيني والأنظمة الدارئة.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 35,
      references: ['Harper’s Illustrated Biochemistry'],
      activities: [
        actQuiz('bph-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي مما يلي يمثّل النظام الدارئ الأهم في البلازما (خارج الخلايا)؟',
            options: ['HCO3− / H2CO3', 'الفوسفات', 'الدهون الثلاثية', 'اليوريا'],
            correctIndex: 0,
            explanation: 'نظام البيكربونات هو الدارئ الرئيسي خارج الخلايا لأنه نظام مفتوح تتحكم فيه الرئتان والكليتان.',
          },
          {
            prompt: 'عندما يكون [HCO3−] = 20 × [H2CO3] تقريباً فإن pH الدم الطبيعي يقارب:',
            options: ['6.1', '7.0', '7.4', '8.2'],
            correctIndex: 2,
            explanation: 'بما أن pKa = 6.1 وlog(20) ≈ 1.3 فإن pH = 6.1 + 1.3 = 7.4.',
          },
        ], 70),
      ],
    }),

    // ==================== BIOCHEMISTRY Y1: CARB & LIPID CHEMISTRY ====================
    makeLesson({
      id: 'les-y1-bio-cl-1',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-carb-lipid',
      titleAr: 'كيمياء الكربوهيدرات والروابط الغليكوسيدية',
      titleEn: 'Carbohydrate Chemistry',
      summary: 'السكريات الأحادية والمصاوغات والسكريات الثنائية والمتعددة ذات الأهمية الطبية.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry — Carbohydrates'],
      activities: [
        actMatching('bcl1-match', 'طابق السكر مع تركيبه أو أهميته', [
          ['Maltose', 'Glucose + Glucose برابطة α(1→4)'],
          ['Lactose', 'Galactose + Glucose برابطة β(1→4)'],
          ['Sucrose', 'Glucose + Fructose — سكر غير مختزل'],
          ['Glycogen', 'عديد سكر متفرع يخزّن الجلوكوز في الكبد والعضلات'],
        ]),
        actFlashcards('bcl1-fc', 'بطاقات سريعة في تصنيف السكريات', [
          ['Epimers', 'سكريات تختلف في موضع OH عند ذرة كربون واحدة فقط (مثل الجلوكوز والجالاكتوز عند C4).', ''],
          ['Anomers (α vs β)', 'اختلاف الترتيب عند ذرة الكربون الأنوميرية (C1 في الألدوزات).', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-bio-cl-2',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-carb-lipid',
      titleAr: 'كيمياء الليبيدات والأحماض الدهنية',
      titleEn: 'Lipid Chemistry',
      summary: 'الأحماض الدهنية الأساسية، الدهون الفوسفورية، السفينغوليبيدات، والكوليسترول.',
      order: 2,
      references: ['Harper’s Illustrated Biochemistry — Lipids of Physiologic Significance'],
      activities: [
        actReading('bcl2-read', 'التصنيف الوظيفي لليبيدات', [
          { kind: 'list', items: [
            'الأحماض الدهنية الأساسية (Essential fatty acids): Linoleic acid (ω-6) وAlpha-linolenic acid (ω-3) لعدم قدرة الجسم على إدخال رابطة مزدوجة بعد C9.',
            'الفوسفوليبيدات (مثل Dipalmitoyl phosphatidylcholine / Lecithin): المكوّن الأساسي للـ Pulmonary surfactant.',
            'الكوليسترول: طليعة هرمونات الستيرويد والأملاح الصفراوية وفيتامين D.',
          ]},
        ]),
        actTrueFalse(
          'bcl2-tf',
          'الليبيدات الأمفيباثية',
          'تتكوّن الفوسفوليبيدات من رأس قطبي محب للماء وذيلين غير قطبيين كارهين للماء، مما يؤهلها لتكوين الأغشية الخلوية.',
          true,
          'صحيح؛ الطبيعة الأمفيباثية (Amphipathic) هي التي تجعل الفوسفوليبيدات تصطف تلقائياً في طبقة ثنائية.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-bio-cl-final',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-carb-lipid',
      titleAr: 'التحدي النهائي: كيمياء الكربوهيدرات والليبيدات',
      titleEn: 'Final Challenge: Carb & Lipid Chemistry',
      summary: 'مراجعة تفاعلية للسكريات والدهون الحيوية.',
      order: 3,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Lippincott Illustrated Reviews: Biochemistry'],
      activities: [
        actQuiz('bcl-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي من السكريات الثنائية التالية يُعد سكَراً غير مختزل (Non-reducing sugar)؟',
            options: ['Lactose', 'Maltose', 'Sucrose', 'Cellobiose'],
            correctIndex: 2,
            explanation: 'في السكروز ترتبط ذرتا الكربون الأنوميريتان للجلوكوز (C1) والفركتوز (C2) معاً فلا تبقى مجموعة مختزلة حرة.',
          },
          {
            prompt: 'أي مما يلي يُعد المكوّن الرئيسي لـ Surfactant الرئوي؟',
            options: ['Triacylglycerol', 'Dipalmitoyl phosphatidylcholine', 'Cholesterol ester', 'Maltose'],
            correctIndex: 1,
            explanation: 'الـ DPPC (الليسيتين) يخفض التوتر السطحي داخل الحويصلات الرئوية ويمنع انخماصها.',
          },
        ], 70),
      ],
    }),

    // ==================== BIOCHEMISTRY Y1: AA, PROTEINS & NUCLEOTIDES ====================
    makeLesson({
      id: 'les-y1-bio-apn-1',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-aa-prot-nuc',
      titleAr: 'الأحماض الأمينية ومستويات بنية البروتين',
      titleEn: 'Amino Acids & Protein Structure',
      summary: 'البنية العامة للحمض الأميني، تصنيف السلاسل الجانبية، ومستويات طي البروتين وتمسّخه.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry — Amino Acids & Protein Structure'],
      activities: [
        actDiagram(
          'bapn1-diag',
          'البنية العامة للحمض الأميني (α-Amino Acid)',
          VERIFIED_MEDICAL_DIAGRAMS.aminoAcid,
          'Ball-and-stick structure of a generic alpha-amino acid showing amino group, carboxyl group, and R side chain',
          [
            { x: 25, y: 50, label: 'Amino Group (-NH2)', explanation: 'مجموعة قاعدية تتأين إلى -NH3+ عند pH الفسيولوجي.' },
            { x: 75, y: 50, label: 'Carboxyl Group (-COOH)', explanation: 'مجموعة حمضية تفقد بروتوناً لتصبح -COO− عند pH الفسيولوجي.' },
            { x: 50, y: 20, label: 'Side Chain (R group)', explanation: 'تحدد الهوية الكيميائية للحمض الأميني (قطبي، غير قطبي، حمضي، قاعدي).' },
          ]
        ),
        actOrdering(
          'bapn1-ord',
          'رتّب مستويات البنية البروتينية',
          'رتّب مستويات تنظيم البروتين من الأبسط إلى الأكثر تعقيداً:',
          [
            'البنية الأولية (Primary): تسلسل الأحماض الأمينية بالروابط الببتيدية',
            'البنية الثانوية (Secondary): التفاف α-helix وβ-sheet بروابط هيدروجينية',
            'البنية الثالثية (Tertiary): الطي ثلاثي الأبعاد لسلسلة ببتيدية واحدة',
            'البنية الرابعية (Quaternary): ارتباط أكثر من سلسلة واحدة مثل الهيموغلوبين',
          ],
          'تُثبَّت البنية الأولية بروابط تساهمية ببتيدية فلا تنكسر بالتمسّخ الحراري العادي، بخلاف المستويات الأعلى.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-bio-apn-2',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-aa-prot-nuc',
      titleAr: 'كيمياء النيوكليوتيدات والأحماض النووية',
      titleEn: 'Nucleotide Chemistry',
      summary: 'الفرق بين البيورينات والبريميدينات، والنيوكليوسيد والنيوكليوتيد، وتركيب DNA وRNA.',
      order: 2,
      references: ['Harper’s Illustrated Biochemistry — Nucleotides'],
      activities: [
        actFlashcards('bapn2-fc', 'أساسيات كيمياء النيوكليوتيدات', [
          ['Purines (Pure As Gold)', 'Adenine وGuanine — حلقتان مزدوجتان.', ''],
          ['Pyrimidines (CUT)', 'Cytosine وUracil (في RNA فقط) وThymine (في DNA فقط) — حلقة واحدة.', ''],
          ['Nucleoside vs Nucleotide', 'النيوكليوسيد = قاعدة + سكر خماسي؛ النيوكليوتيد = نيوكليوسيد + مجموعة فوسفات أو أكثر.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-bio-apn-final',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-aa-prot-nuc',
      titleAr: 'التحدي النهائي: البروتينات والنيوكليوتيدات',
      titleEn: 'Final Challenge: Proteins & Nucleotides',
      summary: 'اختبار ختامي لبنية البروتينات والقواعد النيتروجينية.',
      order: 3,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Lippincott Illustrated Reviews: Biochemistry'],
      activities: [
        actQuiz('bapn-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي مما يلي يمثّل قاعدة نيتروجينية من البيورينات؟',
            options: ['Cytosine', 'Thymine', 'Guanine', 'Uracil'],
            correctIndex: 2,
            explanation: 'البيورينات هي Adenine وGuanine وتتكوّن من حلقتين.',
          },
          {
            prompt: 'أي مستوى من بنية البروتين يبقى سليماً غالباً عند التمسّخ (Denaturation)؟',
            options: ['البنية الأولية', 'البنية الثانوية', 'البنية الثالثية', 'البنية الرابعية'],
            correctIndex: 0,
            explanation: 'التمسّخ يكسر الروابط الضعيفة (هيدروجينية/أيونية/كارهة للماء) لكنه لا يكسر الروابط الببتيدية الأولية.',
          },
        ], 70),
      ],
    }),

    // ==================== BIOCHEMISTRY Y1: ENZYMES & VITAMINS ====================
    makeLesson({
      id: 'les-y1-bio-ev-1',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-enz-vit',
      titleAr: 'الإنزيمات والحركية والتثبيط',
      titleEn: 'Enzymes, Kinetics & Inhibition',
      summary: 'آلية التلاؤم المستحث، دلالات Km وVmax، والفرق بين التثبيط التنافسي وغير التنافسي.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry — Enzymes'],
      activities: [
        actDiagram(
          'bev1-diag',
          'نموذج التلاؤم المستحث للإنزيم (Induced Fit)',
          VERIFIED_MEDICAL_DIAGRAMS.enzymeFit,
          'Induced fit model diagram of enzyme active site binding substrate',
          [
            { x: 25, y: 50, label: 'Active Site (الموقع النشط)', explanation: 'يتكيّف شكله عند ارتباط الركيزة لتقليل طاقة التنشيط (Activation Energy).' },
            { x: 70, y: 50, label: 'Enzyme-Substrate Complex', explanation: 'المعقد الانتقالي الذي يتحول فيه التفاعل لإنتاج الناتج وتحرير الإنزيم سليماً.' },
          ]
        ),
        actMatching('bev1-match', 'طابق نوع التثبيط مع تأثيره على Km وVmax', [
          ['Competitive Inhibition (تنافسي)', 'يزيد Km الظاهرية، ويبقى Vmax ثابتاً'],
          ['Noncompetitive Inhibition (غير تنافسي)', 'يخفض Vmax، وتبقى Km ثابتة'],
          ['Uncompetitive Inhibition', 'يخفض كلّاً من Km وVmax'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y1-bio-ev-2',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-enz-vit',
      titleAr: 'الفيتامينات ومرافقات الإنزيمات',
      titleEn: 'Vitamins & Coenzymes',
      summary: 'التمييز بين الفيتامينات الذائبة في الدهون (ADEK) والماء (B-complex وC) وأبرز أعراض النقص.',
      order: 2,
      references: ['Harper’s Illustrated Biochemistry — Micronutrients: Vitamins & Minerals'],
      activities: [
        actMatching('bev2-match', 'طابق الفيتامين مع حالة نقصه الكلاسيكية', [
          ['Vitamin B1 (Thiamine)', 'مرض البري بري (Beriberi) ومتلازمة Wernicke-Korsakoff'],
          ['Vitamin B3 (Niacin)', 'البلاغرا (Pellagra: Diarrhea, Dermatitis, Dementia)'],
          ['Vitamin C (Ascorbic acid)', 'الإسقربوط (Scurvy) — خلل في تكوين الكولاجين'],
          ['Vitamin D', 'الكساح في الأطفال ولين العظام في البالغين'],
        ]),
        actTrueFalse(
          'bev2-tf',
          'سميّة الفيتامينات',
          'الفيتامينات الذائبة في الدهون (A, D, E, K) أكثر قابلية للتراكم في الجسم وإحداث السميّة مقارنة بالذائبة في الماء.',
          true,
          'صحيح؛ تُخزّن في الكبد والنسيج الشحمي ولا تُطرح بسهولة في البول كالفيتامينات الذائبة في الماء.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y1-bio-ev-final',
      yearId: Y1,
      subjectId: BIO_Y1,
      partId: 'part-y1-bio-enz-vit',
      titleAr: 'التحدي النهائي: الإنزيمات والفيتامينات',
      titleEn: 'Final Challenge: Enzymes & Vitamins',
      summary: 'اختبار ختامي لحركية الإنزيمات ومرافقاتها الفيتامينية.',
      order: 3,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Lippincott Illustrated Reviews: Biochemistry'],
      activities: [
        actQuiz('bev-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي فيتامين يعمل كمرافق إنزيمي في تفاعل الكربوكسلة لعوامل التخثر المعتمدة عليه؟',
            options: ['Vitamin A', 'Vitamin K', 'Vitamin B12', 'Vitamin C'],
            correctIndex: 1,
            explanation: 'يعمل فيتامين K كمرافق لإنزيم γ-glutamyl carboxylase لتفعيل عوامل II, VII, IX, X.',
          },
          {
            prompt: 'في التثبيط التنافسي (Competitive Inhibition)، كيف تتغير قيمتا Km وVmax؟',
            options: ['Km ترتفع وVmax ثابتة', 'Km تنخفض وVmax ترتفع', 'Km ثابتة وVmax تنخفض', 'كلتاهما ترتفع'],
            correctIndex: 0,
            explanation: 'يمكن التغلب على المثبط التنافسي بزيادة تركيز الركيزة، فتبقى Vmax ثابتة لكن ترتفع Km الظاهرية.',
          },
        ], 70),
      ],
    }),
  ],
};
