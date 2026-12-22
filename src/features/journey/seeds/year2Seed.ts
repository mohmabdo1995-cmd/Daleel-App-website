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
  makeSubject,
  VERIFIED_MEDICAL_DIAGRAMS,
} from './journeyDiagrams';

/**
 * Year 2 — Official Curriculum Scope: Semester 3 & Semester 4
 * Subjects created under year-2 (ALL Draft by default):
 * - Anatomy:      subj-anatomy-y2
 * - Physiology:   subj-physiology-y2
 * - Biochemistry: subj-biochemistry-y2
 */
const Y2 = 'year-2';
const ANAT_Y2 = 'subj-anatomy-y2';
const PHYS_Y2 = 'subj-physiology-y2';
const BIO_Y2 = 'subj-biochemistry-y2';

export const YEAR2_JOURNEY_SEED: JourneySeedBundle = {
  subjects: [
    makeSubject({
      id: ANAT_Y2,
      yearId: Y2,
      nameAr: 'التشريح',
      nameEn: 'Anatomy',
      description: 'تشريح الصدر والطرف السفلي والبطن والحوض، مع أنسجة وأجنة الأجهزة التنفسية والدورية والهضمية والبولية والتناسلية.',
      order: 1,
      icon: 'layers',
    }),
    makeSubject({
      id: PHYS_Y2,
      yearId: Y2,
      nameAr: 'الفسيولوجي',
      nameEn: 'Physiology',
      description: 'فسيولوجيا الأجهزة التنفسية والدورية والهضمية والكلوية.',
      order: 2,
      icon: 'activity',
    }),
    makeSubject({
      id: BIO_Y2,
      yearId: Y2,
      nameAr: 'البايوكيمستري',
      nameEn: 'Biochemistry',
      description: 'الأيض الوسيط للكربوهيدرات والليبيدات والبروتينات والهيم والنيوكليوتيدات.',
      order: 3,
      icon: 'flask',
    }),
  ],
  parts: [
    // ---- ANATOMY Y2 (Sem 3 & Sem 4) ----
    makePart({
      id: 'part-y2-anat-thorax',
      yearId: Y2,
      subjectId: ANAT_Y2,
      titleAr: 'تشريح الصدر',
      titleEn: 'Thorax',
      description: 'جدار الصدر، الرئتين والجنب، القلب والتامور، والمنصف والأوعية الكبرى.',
      order: 1,
      xpBonus: 45,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y2-anat-lower-limb',
      yearId: Y2,
      subjectId: ANAT_Y2,
      titleAr: 'تشريح الطرف السفلي',
      titleEn: 'Lower Limb',
      description: 'العظام والمفاصل والعضلات والضفائر القطنية العجزية والتروية الوعائية للطرف السفلي.',
      order: 2,
      xpBonus: 45,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-anat-hist-emb-rc',
      yearId: Y2,
      subjectId: ANAT_Y2,
      titleAr: 'أنسجة وأجنة الجهاز التنفسي والدوري',
      titleEn: 'Histology & Embryology: Respiratory & Cardiovascular',
      description: 'التركيب النسيجي للرغامى والحويصلات والأوعية والقلب، مع تطورهما الجنيني.',
      order: 3,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-anat-abdomen',
      yearId: Y2,
      subjectId: ANAT_Y2,
      titleAr: 'تشريح البطن',
      titleEn: 'Abdomen',
      description: 'جدار البطن، القناة الإربية، الصفاق، الأمعاء، الكبد والمرارة والبنكرياس والطحال والكليتان.',
      order: 4,
      xpBonus: 45,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-anat-pelvis',
      yearId: Y2,
      subjectId: ANAT_Y2,
      titleAr: 'تشريح الحوض',
      titleEn: 'Pelvis',
      description: 'عظام الحوض وأرضيته والعجان والأعضاء البولية والتناسلية والمستقيم.',
      order: 5,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-anat-hist-emb-gug',
      yearId: Y2,
      subjectId: ANAT_Y2,
      titleAr: 'أنسجة وأجنة الجهاز الهضمي والبولي والتناسلي',
      titleEn: 'Histology & Embryology: GIT, Urinary & Genital',
      description: 'التركيب المجهري والتطور الجنيني للأنبوب الهضمي والكلية والجهاز التناسلي الذكري والأنثوي.',
      order: 6,
      xpBonus: 45,
      requirePreviousPart: true,
    }),

    // ---- PHYSIOLOGY Y2 (Sem 3 & Sem 4) ----
    makePart({
      id: 'part-y2-phys-resp',
      yearId: Y2,
      subjectId: PHYS_Y2,
      titleAr: 'فسيولوجيا الجهاز التنفسي',
      titleEn: 'Respiratory System',
      description: 'ميكانيكا التنفس، الحجوم والسعات الرئوية، تبادل الغازات، نقل O2 وCO2، وتنظيم التنفس.',
      order: 1,
      xpBonus: 45,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y2-phys-cvs',
      yearId: Y2,
      subjectId: PHYS_Y2,
      titleAr: 'فسيولوجيا الجهاز الدوري',
      titleEn: 'Cardiovascular System',
      description: 'النظام الكهربائي للقلب، ECG، الدورة القلبية، النتاج القلبي، وتنظيم ضغط الدم الشرياني.',
      order: 2,
      xpBonus: 45,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-phys-git',
      yearId: Y2,
      subjectId: PHYS_Y2,
      titleAr: 'فسيولوجيا الجهاز الهضمي',
      titleEn: 'GIT System',
      description: 'الحركة الهضمية، الإفرازات، هضم وامتصاص العناصر الغذائية، ودور الهرمونات الهضمية.',
      order: 3,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-phys-renal',
      yearId: Y2,
      subjectId: PHYS_Y2,
      titleAr: 'فسيولوجيا الكلى والجهاز البولي',
      titleEn: 'Renal System',
      description: 'الترشيح الكبيبي (GFR)، إعادة الامتصاص والإفراز الأنبوبي، تركيز البول، والتوازن الحمضي القاعدي.',
      order: 4,
      xpBonus: 45,
      requirePreviousPart: true,
    }),

    // ---- BIOCHEMISTRY Y2 (Sem 3 & Sem 4) ----
    makePart({
      id: 'part-y2-bio-carb-met',
      yearId: Y2,
      subjectId: BIO_Y2,
      titleAr: 'أيض الكربوهيدرات',
      titleEn: 'Carbohydrate Metabolism',
      description: 'التحلل السكري، دورة كريبس، الفسفرة التأكسدية، استحداث السكر، وأيض الجليكوجين.',
      order: 1,
      xpBonus: 45,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y2-bio-lipid-met',
      yearId: Y2,
      subjectId: BIO_Y2,
      titleAr: 'أيض الليبيدات',
      titleEn: 'Lipid Metabolism',
      description: 'الأكسدة البيتائية، الأجسام الكيتونية، تصنيع الأحماض الدهنية والكوليسترول، والبروتينات الشحمية.',
      order: 2,
      xpBonus: 45,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-bio-prot-met',
      yearId: Y2,
      subjectId: BIO_Y2,
      titleAr: 'أيض البروتينات والأحماض الأمينية',
      titleEn: 'Protein Metabolism',
      description: 'نقل الأمين ونزعه، دورة اليوريا، ومصير الهياكل الكربونية والأخطاء الأيضية الخلقية.',
      order: 3,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y2-bio-heme-nuc',
      yearId: Y2,
      subjectId: BIO_Y2,
      titleAr: 'أيض الهيم والنيوكليوتيدات',
      titleEn: 'Heme & Nucleotide Metabolism',
      description: 'تخليق الهيم وتكسيره (البيليروبين واليرقان)، وتخليق وهدم البيورينات والبريميدينات والنقرس.',
      order: 4,
      xpBonus: 45,
      requirePreviousPart: true,
    }),
  ],
  lessons: [
    // ---- ANAT Y2: THORAX ----
    makeLesson({
      id: 'les-y2-anat-thx-1',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-thorax',
      titleAr: 'القفص الصدري والمسافة الوربية',
      titleEn: 'Thoracic Cage & Intercostal Space',
      summary: 'القص والأضلاع والحزمة الوعائية العصبية الوربية (VAN) وموقع بزل الجنب الآمن.',
      order: 1,
      references: ['Moore’s Clinically Oriented Anatomy — Thorax'],
      activities: [
        actDiagram(
          'thx1-diag',
          'القفص الصدري وعظم القص',
          VERIFIED_MEDICAL_DIAGRAMS.thoracicCage,
          'Anterior view of the thoracic cage from Gray’s Anatomy',
          [
            { x: 50, y: 20, label: 'Manubrium & Sternal Angle', explanation: 'زاوية لويس (T4/T5) علامة سريرية لحساب الضلع الثاني وتحديد قوس الأبهر وتفرع الرغامى.' },
            { x: 50, y: 48, label: 'Body of Sternum', explanation: 'جسم القص ويتمفصل مع الغضاريف الضلعية للأضلاع من 2 إلى 7.' },
            { x: 70, y: 58, label: 'Costal Margin (الحافة الضلعية)', explanation: 'تتشكل من الغضاريف الضلعية للأضلاع 7 إلى 10.' },
          ]
        ),
        actOrdering(
          'thx1-ord',
          'رتّب عناصر الحزمة الوربية من الأعلى إلى الأسفل',
          'داخل التلم الضلعي (Costal groove) بالترتيب VAN:',
          ['الوريد الوربي (Vein)', 'الشريان الوربي (Artery)', 'العصب الوربي (Nerve)'],
          'لذلك يُدخل إبرة بزل الجنب فوق الحافة العلوية للضلع السفلي لتجنب إصابة الحزمة الوربية.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y2-anat-thx-2',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-thorax',
      titleAr: 'القلب والأوعية الكبرى والتامور',
      titleEn: 'Heart, Great Vessels & Pericardium',
      summary: 'حجرات القلب الأربع وصماماته وترويته الشريانية التاجية.',
      order: 2,
      references: ['Gray’s Anatomy for Students — Thorax'],
      activities: [
        actDiagram(
          'thx2-diag',
          'حجرات القلب والصمامات والأوعية الكبرى',
          VERIFIED_MEDICAL_DIAGRAMS.heartDiagram,
          'Diagram of the human heart showing chambers, valves, aorta, and vena cava',
          [
            { x: 35, y: 42, label: 'Right Atrium (الأذين الأيمن)', explanation: 'يستقبل الدم غير المؤكسج من SVC وIVC والجيب التاجي.' },
            { x: 42, y: 65, label: 'Right Ventricle (البطين الأيمن)', explanation: 'يضخ الدم عبر الصمام الرئوي نحو الجذع الرئوي.' },
            { x: 64, y: 63, label: 'Left Ventricle (البطين الأيسر)', explanation: 'أكثر الحجرات سمكاً ويضخ الدم المؤكسج إلى الأبهر.' },
            { x: 54, y: 18, label: 'Aortic Arch (قوس الأبهر)', explanation: 'يعطي الجذع العضدي الرأسي، الشريان السباتي الأيسر، وتحت الترقوة الأيسر.' },
          ]
        ),
        actFlashcards('thx2-fc', 'بطاقات سريعة في الصدر', [
          ['Sternal angle (Angle of Louis)', 'يقابل القرص بين الفقرتين T4 وT5 وبداية/نهاية قوس الأبهر وتفرّع الرغامى.', ''],
          ['Left Anterior Descending (LAD)', 'أكثر الشرايين التاجية تعرضاً للانسداد ويغذّي معظم الجدار الأمامي للبطين الأيسر.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-anat-thx-final',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-thorax',
      titleAr: 'التحدي النهائي: تشريح الصدر',
      titleEn: 'Final Challenge: Thorax',
      summary: 'اختبار ختامي للصمامات والأوعية والتلم الضلعي.',
      order: 3,
      isFinalChallenge: true,
      xpReward: 45,
      references: ['Moore’s Clinically Oriented Anatomy'],
      activities: [
        actQuiz('thx-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'لتجنّب إصابة الحزمة الوعائية العصبية الوربية أثناء بزل الصدر، تُدخل الإبرة:',
            options: ['مباشرة أسفل الحافة السفلية للضلع', 'مباشرة فوق الحافة العلوية للضلع السفلي', 'عبر غضروف القص', 'داخل التلم الضلعي مباشرة'],
            correctIndex: 1,
            explanation: 'تسير الحزمة (VAN) في التلم الضلعي على الحافة السفلية لكل ضلع، لذا يكون الممر الآمن فوق الحافة العلوية للضلع السفلي.',
          },
          {
            prompt: 'أي مما يلي يمر عند مستوى الزاوية القصية (T4/T5)؟',
            options: ['فتحة الأبهر في الحجاب الحاجز', 'تفرّع الرغامى (Carina)', 'فتحة الوريد الأجوف السفلي', 'نهاية النخاع الشوكي'],
            correctIndex: 1,
            explanation: 'يتفرع الرغامى إلى القصبتين الرئيسيتين اليمنى واليسرى عند مستوى T4/T5.',
          },
        ], 70),
      ],
    }),

    // ---- ANAT Y2: LOWER LIMB ----
    makeLesson({
      id: 'les-y2-anat-ll-1',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-lower-limb',
      titleAr: 'عظام ومفاصل وأعصاب الطرف السفلي',
      titleEn: 'Lower Limb Bones, Joints & Nerves',
      summary: 'عظم الفخذ والساق والضفيرة القطنية العجزية والمثلث الفخذي.',
      order: 1,
      references: ['Moore’s Clinically Oriented Anatomy — Lower Limb'],
      activities: [
        actDiagram(
          'll1-diag',
          'عظم الفخذ (Femur)',
          VERIFIED_MEDICAL_DIAGRAMS.femur,
          'Anterior and posterior views of the femur from Gray’s Anatomy',
          [
            { x: 35, y: 12, label: 'Head & Neck of Femur', explanation: 'يتمفصل مع الحق؛ الكسر في العنق يهدد الشريان المنعطف الفخذي الإنسي.' },
            { x: 25, y: 20, label: 'Greater Trochanter', explanation: 'نقطة ارتكاز العضلات المبعّدة للورك (Gluteus medius & minimus).' },
            { x: 50, y: 50, label: 'Shaft / Linea Aspera', explanation: 'خط خشن خلفي ترتكز عليه عضلات التبعيد والتقريب.' },
          ]
        ),
        actMatching('ll1-match', 'طابق العصب مع نتيجة إصابته في الطرف السفلي', [
          ['Common fibular (peroneal) nerve', 'هبوط القدم (Foot drop)'],
          ['Superior gluteal nerve', 'علامة تريندلنبورغ (Trendelenburg sign)'],
          ['Femoral nerve', 'ضعف بسط الركبة وفقدان منعكس الرضفة'],
          ['Tibial nerve', 'فقدان الانثناء الأخمصي (Plantarflexion)'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-anat-ll-final',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-lower-limb',
      titleAr: 'التحدي النهائي: تشريح الطرف السفلي',
      titleEn: 'Final Challenge: Lower Limb',
      summary: 'اختبار ختامي لمحتويات المثلث الفخذي وإصابات أعصاب الساق.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Gray’s Anatomy for Students'],
      activities: [
        actQuiz('ll-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'محتويات المثلث الفخذي من الوحشي إلى الإنسي هي (NAVEL):',
            options: ['Vein, Artery, Nerve', 'Nerve, Artery, Vein, Empty space/Lymphatics', 'Artery, Vein, Nerve', 'Lymphatics, Vein, Artery'],
            correctIndex: 1,
            explanation: 'من الوحشي إلى الإنسي: Femoral Nerve → Artery → Vein → Empty space (Femoral canal with Lymphatics).',
          },
          {
            prompt: 'كسر عنق الشظية (Neck of fibula) يهدد مباشرة إصابة:',
            options: ['Femoral nerve', 'Common fibular nerve', 'Obturator nerve', 'Sciatic root L2'],
            correctIndex: 1,
            explanation: 'يلتف العصب الشظوي المشترك حول عنق الشظية، وإصابته تؤدي لهبوط القدم.',
          },
        ], 70),
      ],
    }),

    // ---- ANAT Y2: HISTOLOGY & EMBRYOLOGY (RESP & CVS) ----
    makeLesson({
      id: 'les-y2-anat-herc-1',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-hist-emb-rc',
      titleAr: 'نسيجيات وأجنة الجهاز التنفسي والدوري',
      titleEn: 'Histology & Embryology: Resp & CVS',
      summary: 'الظهارة التنفسية، خلايا الحويصلات، طبقات الأوعية الدموية، وطيّ الأنبوب القلبي.',
      order: 1,
      references: ['Junqueira’s Basic Histology', 'Langman’s Medical Embryology'],
      activities: [
        actReading('herc1-read', 'النقاط النسيجية والجنينية الجوهرية', [
          { kind: 'list', items: [
            'الظهارة التنفسية: عمودية كاذبة مطبّقة مهدّبة مع خلايا كأسية (Pseudostratified ciliated columnar epithelium).',
            'الحويصلات: Pneumocytes type I (تبادل الغازات ~95%) وType II (إفراز Surfactant وتجديد الظهارة).',
            'طبقات الوعاء الدموي: Tunica intima, Tunica media, Tunica adventitia.',
            'الأجنة: يتحول الأنبوب القلبي البدائي إلى أربع حجرات، وينشأ الجهاز التنفسي من البرعم التنفسي للمعي الأمامي.',
          ]},
        ]),
        actTrueFalse(
          'herc1-tf',
          'خلايا Surfactant',
          'تفرز الخلايا الرئوية من النوع الأول (Type I Pneumocytes) مادة الـ Surfactant.',
          false,
          'خطأ؛ Type II Pneumocytes هي التي تفرز Surfactant، بينما Type I مسطّحة لتبادل الغازات.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y2-anat-herc-final',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-hist-emb-rc',
      titleAr: 'التحدي النهائي: أنسجة وأجنة التنفسي والدوري',
      titleEn: 'Final Challenge: Resp & CVS Histology/Embryology',
      summary: 'اختبار ختامي للنسيجيات والتطور الجنيني.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Junqueira’s Basic Histology'],
      activities: [
        actQuiz('herc-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي مما يلي يشكّل الحاجز الدموي الهوائي للتبادل الغازي في الرئة؟',
            options: ['Type I pneumocyte + fused basement membrane + capillary endothelium', 'الظهارة العمودية الكاذبة', 'العضلات الملساء للقصيبات', 'الخلايا الكأسية'],
            correctIndex: 0,
            explanation: 'يتكوّن الحاجز الرقيق من الخلية الرئوية من النوع الأول والغشاء القاعدي المندمج وبطانة الشعيرة الدموية.',
          },
        ], 70),
      ],
    }),

    // ---- ANAT Y2: ABDOMEN ----
    makeLesson({
      id: 'les-y2-anat-abd-1',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-abdomen',
      titleAr: 'الأعضاء البطنية والشرايين المفردة للأبهر',
      titleEn: 'Abdominal Viscera & Unpaired Aortic Branches',
      summary: 'المعي الأمامي والأوسط والخلفي، الكبد والبنكرياس والطحال والكلى، وفروع الأبهر البطني.',
      order: 1,
      references: ['Moore’s Clinically Oriented Anatomy — Abdomen'],
      activities: [
        actDiagram(
          'abd1-diag',
          'البنكرياس والقناة الصفراوية',
          VERIFIED_MEDICAL_DIAGRAMS.pancreas,
          'Diagram of the pancreas, pancreatic duct, and duodenum',
          [
            { x: 35, y: 55, label: 'Head of Pancreas', explanation: 'يحتضنه انحناء الإثني عشر (C-loop) وتمر خلفه القناة الصفراوية الجامعة.' },
            { x: 58, y: 45, label: 'Body of Pancreas', explanation: 'يمتد أمام الفقرة L1–L2 خلف المعدة.' },
            { x: 78, y: 38, label: 'Tail of Pancreas', explanation: 'عضو داخل الصفاق (Intraperitoneal) يمتد نحو سرة الطحال.' },
          ]
        ),
        actMatching('abd1-match', 'طابق الشريان البطني المفرد مع مستوى منشئه ونطاقه', [
          ['Celiac trunk (T12)', 'المعي الأمامي (الكبد، المعدة، الطحال، جزء من البنكرياس)'],
          ['Superior Mesenteric Artery (L1)', 'المعي الأوسط (حتى ثلثي القولون المستعرض)'],
          ['Inferior Mesenteric Artery (L3)', 'المعي الخلفي (الثلث الأخير للمستعرض حتى أعلى القناة الشرجية)'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-anat-abd-final',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-abdomen',
      titleAr: 'التحدي النهائي: تشريح البطن',
      titleEn: 'Final Challenge: Abdomen',
      summary: 'اختبار ختامي لفروع الأبهر والصفاق والقناة الإربية.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Moore’s Clinically Oriented Anatomy'],
      activities: [
        actQuiz('abd-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ينشأ الشريان المساريقي العلوي (SMA) من الأبهر البطني عند مستوى:',
            options: ['T12', 'L1', 'L3', 'L4'],
            correctIndex: 1,
            explanation: 'Celiac عند T12، وSMA عند L1، وIMA عند L3، ويتفرع الأبهر إلى الحرقفيين عند L4.',
          },
        ], 70),
      ],
    }),

    // ---- ANAT Y2: PELVIS ----
    makeLesson({
      id: 'les-y2-anat-pel-1',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-pelvis',
      titleAr: 'عظام الحوض وأرضية الحوض والعجان',
      titleEn: 'Bony Pelvis, Pelvic Floor & Perineum',
      summary: 'مكونات عظم الورك، العضلة رافعة الشرج (Levator ani)، ومثلثا العجان.',
      order: 1,
      references: ['Moore’s Clinically Oriented Anatomy — Pelvis and Perineum'],
      activities: [
        actDiagram(
          'pel1-diag',
          'الحوض العظمي (Bony Pelvis)',
          VERIFIED_MEDICAL_DIAGRAMS.pelvis,
          'Anterior view of the bony pelvis from Gray’s Anatomy',
          [
            { x: 50, y: 20, label: 'Sacrum (العجز)', explanation: 'يشكل الجدار الخلفي للحوض الحقيقي ويحمل جذور الأعصاب العجزية.' },
            { x: 25, y: 38, label: 'Ilium (الحرقفة)', explanation: 'الجزء العلوي الواسع من عظم الورك.' },
            { x: 50, y: 78, label: 'Pubic Symphysis', explanation: 'المفصل الغضروفي الأمامي بين عظمتي العانة.' },
          ]
        ),
        actFlashcards('pel1-fc', 'بطاقات سريعة في الحوض', [
          ['Levator ani', 'العضلة الرئيسية في الحجاب الحوضي وتضم Puborectalis وPubococcygeus وIliococcygeus.', ''],
          ['Pudendal nerve (S2–S4)', 'العصب الرئيسي للإحساس والحركة في منطقة العجان.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-anat-pel-final',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-pelvis',
      titleAr: 'التحدي النهائي: تشريح الحوض',
      titleEn: 'Final Challenge: Pelvis',
      summary: 'تقييم ختامي لأرضية الحوض والأعضاء الحوضية.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Gray’s Anatomy for Students'],
      activities: [
        actQuiz('pel-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما العصب الرئيسي الذي يغذّي منطقة العجان والمصرة الشرجية الخارجية؟',
            options: ['Obturator nerve', 'Pudendal nerve (S2–S4)', 'Femoral nerve', 'Ilioinguinal nerve'],
            correctIndex: 1,
            explanation: 'يمر العصب الفرجي (Pudendal nerve) عبر قناة ألكوك ويغذّي عضلات وجلد العجان.',
          },
        ], 70),
      ],
    }),

    // ---- ANAT Y2: HISTOLOGY & EMBRYOLOGY (GIT, URINARY, GENITAL) ----
    makeLesson({
      id: 'les-y2-anat-heg-1',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-hist-emb-gug',
      titleAr: 'نسيجيات وأجنة الهضمي والبولي والتناسلي',
      titleEn: 'Histology & Embryology: GIT, Urinary & Genital',
      summary: 'الطبقات الأربع لجدار الأنبوب الهضمي، بنية النفرون، ومراحل تطور الكلية والأقنية التناسلية.',
      order: 1,
      references: ['Junqueira’s Basic Histology', 'Langman’s Medical Embryology'],
      activities: [
        actOrdering(
          'heg1-ord',
          'رتّب طبقات جدار الأنبوب الهضمي من التجويف للخارج',
          'الترتيب العام في المريء والمعدة والأمعاء:',
          ['المخاطية (Mucosa)', 'تحت المخاطية (Submucosa)', 'العضلية الخارجية (Muscularis externa)', 'المصلية أو البرانية (Serosa / Adventitia)'],
          'توجد ضفيرة Meissner في تحت المخاطية وضفيرة Auerbach بين طبقتي العضلية الخارجية.'
        ),
        actMatching('heg1-match', 'طابق التركيب الجنيني مع ما يُعطيه', [
          ['Mesonephric (Wolffian) duct', 'الأسهر والبربخ والحويصلة المنوية في الذكر'],
          ['Paramesonephric (Müllerian) duct', 'قناتي فالوب والرحم والجزء العلوي للمهبل في الأنثى'],
          ['Metanephros', 'الكلية الدائمة النهائية'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-anat-heg-final',
      yearId: Y2,
      subjectId: ANAT_Y2,
      partId: 'part-y2-anat-hist-emb-gug',
      titleAr: 'التحدي النهائي: أنسجة وأجنة الهضمي والبولي والتناسلي',
      titleEn: 'Final Challenge: GIT/Urinary/Genital Hist & Emb',
      summary: 'اختبار ختامي للنسيجيات والأجنة.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Langman’s Medical Embryology'],
      activities: [
        actQuiz('heg-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'يتكون الجهاز البولي التناسلي أساساً من أي جزء من الأديم المتوسط؟',
            options: ['Paraxial mesoderm', 'Intermediate mesoderm', 'Lateral plate mesoderm', 'Neural crest'],
            correctIndex: 1,
            explanation: 'ينشأ كل من الجهاز البولي ومعظم الجهاز التناسلي من الأديم المتوسط الوسيط (Intermediate mesoderm).',
          },
        ], 70),
      ],
    }),

    // ---- PHYS Y2: RESPIRATORY ----
    makeLesson({
      id: 'les-y2-phys-resp-1',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-resp',
      titleAr: 'الجهاز التنفسي وتبادل الغازات',
      titleEn: 'Respiratory Mechanics & Gas Exchange',
      summary: 'أجزاء الجهاز التنفسي، الحجوم والسعات الرئوية، ومنحنى تشبّع الهيموغلوبين بالأكسجين.',
      order: 1,
      references: ['Guyton and Hall — Pulmonary Ventilation & Gas Transport'],
      activities: [
        actDiagram(
          'pr1-diag',
          'مكونات الجهاز التنفسي',
          VERIFIED_MEDICAL_DIAGRAMS.respiratory,
          'Complete respiratory system diagram showing trachea, bronchi, lungs, and diaphragm',
          [
            { x: 50, y: 28, label: 'Trachea (الرغامى)', explanation: 'أنبوب غضروفي ينقل الهواء إلى القصبتين الرئيسيتين عند T4/T5.' },
            { x: 38, y: 52, label: 'Right Lung (3 Lobes)', explanation: 'الرئة اليمنى أقصر وأعرض وتحتوي على 3 فصوص.' },
            { x: 62, y: 52, label: 'Left Lung (2 Lobes)', explanation: 'تحتوي على الثلمة القلبية وفصين فقط.' },
            { x: 50, y: 78, label: 'Diaphragm (الحجاب الحاجز)', explanation: 'العضلة الرئيسية للشهيق؛ يعصّبها Phrenic nerve (C3–C5).' },
          ]
        ),
        actFlashcards('pr1-fc', 'بطاقات سريعة للتنفس', [
          ['Functional Residual Capacity (FRC)', 'ERV + RV — الحجم المتبقي في الرئتين نهاية الزفير الطبيعي.', ''],
          ['Bohr effect (إزاحة المنحنى لليمين)', 'زيادة CO2 وH+ ودرجة الحرارة و2,3-BPG تسهّل تحرير O2 للأنسجة.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-phys-resp-final',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-resp',
      titleAr: 'التحدي النهائي: فسيولوجيا التنفس',
      titleEn: 'Final Challenge: Respiratory Physiology',
      summary: 'اختبار ختامي لميكانيكا التنفس ونقل الغازات.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('pr-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي من العوامل التالية يُزيح منحنى تفكك الأكسجين-هيموغلوبين إلى اليمين (زيادة تحرير O2 للأنسجة)؟',
            options: ['انخفاض الحرارة', 'انخفاض CO2', 'ارتفاع تركيز H+ (الحماض)', 'انخفاض 2,3-BPG'],
            correctIndex: 2,
            explanation: 'ارتفاع H+ (انخفاض pH) وCO2 والحرارة و2,3-BPG كلها تُزيح المنحنى لليمين.',
          },
        ], 70),
      ],
    }),

    // ---- PHYS Y2: CVS ----
    makeLesson({
      id: 'les-y2-phys-cvs-1',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-cvs',
      titleAr: 'تخطيط القلب الكهربائي والدورة القلبية',
      titleEn: 'ECG & Cardiac Cycle',
      summary: 'قراءة موجات ECG الطبيعية ومسار التوصيل الكهربائي ومعادلة النتاج القلبي والضغط.',
      order: 1,
      references: ['Guyton and Hall — Cardiac Cycle & Electrocardiogram'],
      activities: [
        actDiagram(
          'pcvs1-diag',
          'موجات تخطيط القلب الطبيعي (Normal Sinus Rhythm)',
          VERIFIED_MEDICAL_DIAGRAMS.ecg,
          'Labeled normal sinus rhythm ECG tracing showing P wave, QRS complex, and T wave',
          [
            { x: 22, y: 58, label: 'P Wave', explanation: 'زوال استقطاب الأذينين.' },
            { x: 40, y: 20, label: 'QRS Complex', explanation: 'زوال استقطاب البطينين (ويُخفي إعادة استقطاب الأذينين).' },
            { x: 68, y: 52, label: 'T Wave', explanation: 'إعادة استقطاب البطينين.' },
          ]
        ),
        actOrdering(
          'pcvs1-ord',
          'رتّب مسار التوصيل الكهربائي في القلب',
          'من منظم الضربات الطبيعي حتى العضلة البطينية:',
          ['العقدة الجيبية الأذينية (SA node)', 'العقدة الأذينية البطينية (AV node)', 'حزمة هيس (Bundle of His)', 'الفروع اليمنى واليسرى للحزمة', 'ألياف بركنجي (Purkinje fibers)'],
          'تؤخّر العقدة AV الإشارة قليلاً للسماح بامتلاء البطينين قبل الانقباض.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y2-phys-cvs-final',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-cvs',
      titleAr: 'التحدي النهائي: فسيولوجيا القلب والدوران',
      titleEn: 'Final Challenge: Cardiovascular Physiology',
      summary: 'اختبار ختامي للنتاج القلبي والضغط وتخطيط القلب.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Ganong’s Review of Medical Physiology'],
      activities: [
        actQuiz('pcvs-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ينشأ الصوت القلبي الأول (S1) نتيجة إغلاق:',
            options: ['الصمامين الأبهري والرئوي', 'الصمامين التاجي وثلاثي الشرفات', 'الصمام الأبهري فقط', 'الثقبة البيضوية'],
            correctIndex: 1,
            explanation: 'S1 يوافق إغلاق الصمامين الأذينيين البطينيين (Mitral & Tricuspid) بداية الانقباض البطيني.',
          },
        ], 70),
      ],
    }),

    // ---- PHYS Y2: GIT ----
    makeLesson({
      id: 'les-y2-phys-git-1',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-git',
      titleAr: 'الجهاز الهضمي والهرمونات والإفرازات',
      titleEn: 'GIT Motility, Secretions & Hormones',
      summary: 'نظرة شاملة على أعضاء الهضم وأهم الهرمونات الهضمية الأربع.',
      order: 1,
      references: ['Guyton and Hall — Gastrointestinal Physiology'],
      activities: [
        actDiagram(
          'pgit1-diag',
          'خريطة الجهاز الهضمي',
          VERIFIED_MEDICAL_DIAGRAMS.digestive,
          'Diagram of the human digestive system',
          [
            { x: 52, y: 40, label: 'Stomach (المعدة)', explanation: 'تفرز HCl والعامل الداخلي (Intrinsic factor) والبيبسينوجين.' },
            { x: 40, y: 44, label: 'Liver (الكبد)', explanation: 'ينتج العصارة الصفراوية اللازمة لاستحلاب الدهون.' },
            { x: 50, y: 65, label: 'Small Intestine (الأمعاء الدقيقة)', explanation: 'الموقع الرئيسي لهضم وامتصاص معظم العناصر الغذائية.' },
          ]
        ),
        actMatching('pgit1-match', 'طابق الهرمون الهضمي مع وظيفته الأساسية', [
          ['Gastrin', 'يحفّز الخلايا الجدارية في المعدة لإفراز HCl'],
          ['Secretin', 'يحفّز إفراز البيكربونات القلوية من البنكرياس'],
          ['CCK (Cholecystokinin)', 'يحفّز انقباض المرارة وإفراز إنزيمات البنكرياس'],
          ['Somatostatin', 'يثبط جميع الإفرازات والهرمونات الهضمية تقريباً'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-phys-git-final',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-git',
      titleAr: 'التحدي النهائي: فسيولوجيا الجهاز الهضمي',
      titleEn: 'Final Challenge: GIT Physiology',
      summary: 'اختبار ختامي للإفرازات والهرمونات والامتصاص.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('pgit-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'امتصاص فيتامين B12 يعتمد على الارتباط بالعامل الداخلي ويحدث في:',
            options: ['المعدة', 'الإثني عشر', 'اللفائفي الانتهائي (Terminal ileum)', 'القولون السيني'],
            correctIndex: 2,
            explanation: 'تفرز الخلايا الجدارية العامل الداخلي، ويُمتص المعقد B12-IF في اللفائفي الانتهائي.',
          },
        ], 70),
      ],
    }),

    // ---- PHYS Y2: RENAL ----
    makeLesson({
      id: 'les-y2-phys-ren-1',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-renal',
      titleAr: 'النفرون والترشيح الكبيبي وتنظيم الماء',
      titleEn: 'Nephron, GFR & Tubular Function',
      summary: 'مكونات النفرون، آلية عمل GFR، ومواقع إعادة الامتصاص وتأثير ADH والألدوستيرون.',
      order: 1,
      references: ['Guyton and Hall — Urine Formation by the Kidneys'],
      activities: [
        actDiagram(
          'pren1-diag',
          'بنية النفرون الكلوي',
          VERIFIED_MEDICAL_DIAGRAMS.nephron,
          'Diagram of a kidney nephron showing glomerulus, proximal tubule, loop of Henle, distal tubule, and collecting duct',
          [
            { x: 25, y: 25, label: 'Glomerulus (الكبيبة)', explanation: 'موقع الترشيح الكبيبي الأولي (GFR ≈ 125 mL/min).' },
            { x: 42, y: 30, label: 'Proximal Convoluted Tubule', explanation: 'تعيد امتصاص ≈65% من الماء والصوديوم و100% من الجلوكوز والأحماض الأمينية.' },
            { x: 52, y: 78, label: 'Loop of Henle (عروة هنلي)', explanation: 'الآلية المعاكسة لتركيز البول.' },
            { x: 80, y: 50, label: 'Collecting Duct (القناة الجامعة)', explanation: 'موقع عمل ADH لإعادة امتصاص الماء عبر Aquaporin-2.' },
          ]
        ),
        actTrueFalse(
          'pren1-tf',
          'إعادة امتصاص الجلوكوز',
          'في الظروف الطبيعية، يُعاد امتصاص 100% من الجلوكوز المرشّح في الأنبوب القريب (PCT) عبر ناقلات SGLT-2.',
          true,
          'صحيح؛ حتى عتبة البلازما (≈ 180 mg/dL) يُعاد امتصاص كامل الجلوكوز في PCT.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y2-phys-ren-final',
      yearId: Y2,
      subjectId: PHYS_Y2,
      partId: 'part-y2-phys-renal',
      titleAr: 'التحدي النهائي: فسيولوجيا الكلى',
      titleEn: 'Final Challenge: Renal Physiology',
      summary: 'اختبار ختامي لوظائف النفرون والتوازن المائي.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('pren-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما الهرمون الذي يزيد نفاذية القناة الجامعة للماء بإدراج قنوات Aquaporin-2؟',
            options: ['Aldosterone', 'ADH (Vasopressin)', 'ANP', 'Renin'],
            correctIndex: 1,
            explanation: 'يرتبط ADH بمستقبلات V2 في القناة الجامعة لزيادة إعادة امتصاص الماء وتركيز البول.',
          },
        ], 70),
      ],
    }),

    // ---- BIO Y2: CARBOHYDRATE METABOLISM ----
    makeLesson({
      id: 'les-y2-bio-cm-1',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-carb-met',
      titleAr: 'التحلل السكري ودورة كريبس وسلسلة نقل الإلكترون',
      titleEn: 'Glycolysis, Krebs Cycle & ETC',
      summary: 'المسارات المركزية لإنتاج ATP والإنزيمات المنظمة لها.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry — Bioenergetics & Carbohydrate Metabolism'],
      activities: [
        actDiagram(
          'bcm1-diag',
          'مسار التحلل السكري (Glycolysis)',
          VERIFIED_MEDICAL_DIAGRAMS.glycolysis,
          'Glycolysis pathway diagram from glucose to pyruvate',
          [
            { x: 50, y: 12, label: 'Hexokinase / Glucokinase', explanation: 'الخطوة الأولى غير العكوسة لحبس الجلوكوز داخل الخلية كـ Glucose-6-P.' },
            { x: 50, y: 32, label: 'PFK-1 (الخطوة المحددة للمعدل)', explanation: 'أهم إنزيم منظم في التحلل السكري؛ يُنشَّط بـ AMP وFructose-2,6-BP ويُثبَّط بـ ATP وCitrate.' },
            { x: 50, y: 88, label: 'Pyruvate Kinase', explanation: 'الخطوة الأخيرة غير العكوسة لتكوين البيروفات وتوليد ATP.' },
          ]
        ),
        actDiagram(
          'bcm1-diag2',
          'دورة حمض الستريك (Krebs Cycle)',
          VERIFIED_MEDICAL_DIAGRAMS.krebs,
          'Citric acid cycle (Krebs cycle) diagram',
          [
            { x: 50, y: 15, label: 'Citrate Synthase', explanation: 'يدمج Acetyl-CoA (2C) مع Oxaloacetate (4C) لإنتاج Citrate (6C).' },
            { x: 80, y: 55, label: 'Isocitrate Dehydrogenase', explanation: 'الخطوة المحددة للمعدل في دورة كريبس وتنتج NADH وCO2.' },
          ]
        ),
        actDiagram(
          'bcm1-diag3',
          'سلسلة نقل الإلكترون (Electron Transport Chain)',
          VERIFIED_MEDICAL_DIAGRAMS.etc,
          'Mitochondrial electron transport chain diagram showing complexes I to IV and ATP synthase',
          [
            { x: 22, y: 50, label: 'Complex I', explanation: 'يستقبل الإلكترونات من NADH ويضخ البروتونات للحيز بين الغشائيين.' },
            { x: 82, y: 50, label: 'ATP Synthase (Complex V)', explanation: 'يستخدم التدرج البروتوني لتصنيع ATP من ADP + Pi.' },
          ]
        ),
      ],
    }),
    makeLesson({
      id: 'les-y2-bio-cm-final',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-carb-met',
      titleAr: 'التحدي النهائي: أيض الكربوهيدرات',
      titleEn: 'Final Challenge: Carbohydrate Metabolism',
      summary: 'اختبار ختامي للإنزيمات المحددة للمعدل.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Harper’s Illustrated Biochemistry'],
      activities: [
        actQuiz('bcm-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما الإنزيم المحدد لمعدل (Rate-limiting) مسار التحلل السكري (Glycolysis)؟',
            options: ['Hexokinase', 'Phosphofructokinase-1 (PFK-1)', 'Aldolase', 'Lactate dehydrogenase'],
            correctIndex: 1,
            explanation: 'PFK-1 هو نقطة الالتزام والإنزيم المنظم الأهم في التحلل السكري.',
          },
        ], 70),
      ],
    }),

    // ---- BIO Y2: LIPID METABOLISM ----
    makeLesson({
      id: 'les-y2-bio-lm-1',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-lipid-met',
      titleAr: 'الأكسدة البيتائية والكوليسترول والأجسام الكيتونية',
      titleEn: 'Beta-Oxidation, Ketones & Cholesterol',
      summary: 'تحلل الأحماض الدهنية بالميتوكوندريا، تكوّن الكيتونات، وتصنيع الكوليسترول والبروتينات الشحمية.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry — Lipid Metabolism'],
      activities: [
        actMatching('blm1-match', 'طابق المسار الدهني مع الإنزيم المحدد لمعدله', [
          ['تصنيع الأحماض الدهنية', 'Acetyl-CoA carboxylase (ACC)'],
          ['نقل الأحماض الدهنية للميتوكوندريا (β-oxidation)', 'CPT-1 (Carnitine palmitoyltransferase I)'],
          ['تصنيع الكوليسترول', 'HMG-CoA reductase (هدف أدوية Statins)'],
          ['تكوين الأجسام الكيتونية', 'HMG-CoA synthase (الميتوكوندري)'],
        ]),
        actTrueFalse(
          'blm1-tf',
          'الاستخدام الكبدي للأجسام الكيتونية',
          'الكبد هو العضو الذي يصنّع الأجسام الكيتونية، ولكنه لا يستطيع استخدامها كمصدر طاقة.',
          true,
          'صحيح؛ لغياب إنزيم Thiophorase (Succinyl-CoA:acetoacetate CoA transferase) في الكبد.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y2-bio-lm-final',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-lipid-met',
      titleAr: 'التحدي النهائي: أيض الليبيدات',
      titleEn: 'Final Challenge: Lipid Metabolism',
      summary: 'اختبار ختامي لتنظيم أيض الدهون والكوليسترول.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Harper’s Illustrated Biochemistry'],
      activities: [
        actQuiz('blm-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي إنزيم تثبطه أدوية الستاتين (Statins) لخفض الكوليسترول؟',
            options: ['HMG-CoA reductase', 'Acetyl-CoA carboxylase', 'CPT-1', 'Lipoprotein lipase'],
            correctIndex: 0,
            explanation: 'تثبّط الستاتينات بشكل تنافسي إنزيم HMG-CoA reductase وهو الخطوة المحددة لتصنيع الكوليسترول.',
          },
        ], 70),
      ],
    }),

    // ---- BIO Y2: PROTEIN METABOLISM ----
    makeLesson({
      id: 'les-y2-bio-pm-1',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-prot-met',
      titleAr: 'نقل الأمين ودورة اليوريا',
      titleEn: 'Transamination & Urea Cycle',
      summary: 'كيف يتخلص الجسم من الأمونيا السامة عبر تحويلها إلى يوريا في الكبد.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry — Amino Acids: Disposal of Nitrogen'],
      activities: [
        actReading('bpm1-read', 'دورة اليوريا (الميتوكوندريا + السيتوبلازم)', [
          { kind: 'list', items: [
            'تحتاج تفاعلات نقل الأمين (ALT, AST) إلى فيتامين B6 (Pyridoxal phosphate - PLP) كمرافق إنزيمي.',
            'تحدث الخطوتان الأوليان لدورة اليوريا في الميتوكوندريا والخطوات المتبقية في السيتوبلازم.',
            'الإنزيم المحدد للمعدل: Carbamoyl phosphate synthetase I (CPS-I) ويُنشَّط بـ N-acetylglutamate.',
          ]},
        ]),
        actFlashcards('bpm1-fc', 'بطاقات سريعة في أيض البروتين', [
          ['Phenylketonuria (PKU)', 'نقص Phenylalanine hydroxylase ← تراكم الفينيل ألانين وإعاقة ذهنية إن لم يُعالج.', ''],
          ['Maple syrup urine disease', 'نقص Branched-chain α-ketoacid dehydrogenase.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-bio-pm-final',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-prot-met',
      titleAr: 'التحدي النهائي: أيض البروتينات',
      titleEn: 'Final Challenge: Protein Metabolism',
      summary: 'اختبار ختامي لنقل الأمين ودورة اليوريا.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Lippincott Illustrated Reviews: Biochemistry'],
      activities: [
        actQuiz('bpm-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما الفيتامين اللازم كمرافق إنزيمي لجميع تفاعلات نقل الأمين (Transamination)؟',
            options: ['Vitamin B1', 'Vitamin B6 (PLP)', 'Vitamin B12', 'Vitamin C'],
            correctIndex: 1,
            explanation: 'يعمل Pyridoxal phosphate (PLP) المشتق من B6 كمرافق لنواقل الأمين مثل ALT وAST.',
          },
        ], 70),
      ],
    }),

    // ---- BIO Y2: HEME & NUCLEOTIDE METABOLISM ----
    makeLesson({
      id: 'les-y2-bio-hn-1',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-heme-nuc',
      titleAr: 'أيض الهيم والنيوكليوتيدات والنقرس',
      titleEn: 'Heme, Bilirubin & Purine/Pyrimidine Metabolism',
      summary: 'تخليق الهيم، استقلاب البيليروبين، والناتج النهائي للبيورينات (حمض اليوريك).',
      order: 1,
      references: ['Harper’s Illustrated Biochemistry — Porphyrins & Nucleotides'],
      activities: [
        actOrdering(
          'bhn1-ord',
          'رتّب خطوات تحلّل الهيم إلى البيليروبين',
          'المسار الطبيعي داخل الطحال والكبد والأمعاء:',
          [
            'تحويل الهيم إلى Biliverdin بواسطة Heme oxygenase',
            'اختزال Biliverdin إلى Unconjugated Bilirubin',
            'اقتران البيليروبين بالحمض الغلوكوروني في الكبد (UGT1A1)',
            'إفرازه في الصفراء وتحويله في الأمعاء إلى Urobilinogen ثم Stercobilin',
          ],
          'البيليروبين غير المقترن يرتبط بالألبومين ولا يُفرز في البول، بينما المقترن ذائب في الماء.'
        ),
        actFlashcards('bhn1-fc', 'بطاقات عالية الأهمية', [
          ['ALA synthase', 'الإنزيم المحدد لمعدل تصنيع الهيم؛ يُثبَّط بالهيم والهيمين.', ''],
          ['Allopurinol', 'يثبّط Xanthine oxidase لخفض حمض اليوريك في علاج النقرس.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y2-bio-hn-final',
      yearId: Y2,
      subjectId: BIO_Y2,
      partId: 'part-y2-bio-heme-nuc',
      titleAr: 'التحدي النهائي: الهيم والنيوكليوتيدات',
      titleEn: 'Final Challenge: Heme & Nucleotide Metabolism',
      summary: 'اختبار ختامي لليرقان والنقرس.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Lippincott Illustrated Reviews: Biochemistry'],
      activities: [
        actQuiz('bhn-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'ما الناتج النهائي لتكسير قواعد البيورين (Adenine & Guanine) في الإنسان؟',
            options: ['Urea', 'Uric acid (حمض اليوريك)', 'Beta-alanine', 'Bilirubin'],
            correctIndex: 1,
            explanation: 'تُهدم البيورينات إلى حمض اليوريك عبر إنزيم Xanthine oxidase، وارتفاعه يسبب داء النقرس.',
          },
        ], 70),
      ],
    }),
  ],
};
