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
 * Year 3 — Official Curriculum Scope: Semester 5
 * Subjects created under year-3 (ALL Draft by default):
 * - Anatomy:      subj-anatomy-y3
 * - Physiology:   subj-physiology-y3
 * - Biochemistry: subj-biochemistry-y3
 */
const Y3 = 'year-3';
const ANAT_Y3 = 'subj-anatomy-y3';
const PHYS_Y3 = 'subj-physiology-y3';
const BIO_Y3 = 'subj-biochemistry-y3';

export const YEAR3_JOURNEY_SEED: JourneySeedBundle = {
  subjects: [
    makeSubject({
      id: ANAT_Y3,
      yearId: Y3,
      nameAr: 'التشريح',
      nameEn: 'Anatomy',
      description: 'تشريح الرأس والرقبة وأجنتهما، والتشريح العصبي (Neuroanatomy)، وأنسجة الغدد الصماء والجهاز العصبي المركزي.',
      order: 1,
      icon: 'brain',
    }),
    makeSubject({
      id: PHYS_Y3,
      yearId: Y3,
      nameAr: 'الفسيولوجي',
      nameEn: 'Physiology',
      description: 'فسيولوجيا الغدد الصماء، الجهاز التناسلي، والجهاز العصبي المركزي.',
      order: 2,
      icon: 'sparkles',
    }),
    makeSubject({
      id: BIO_Y3,
      yearId: Y3,
      nameAr: 'البايوكيمستري',
      nameEn: 'Biochemistry',
      description: 'الوراثة والبيولوجيا الجزيئية، الهرمونات وأيض الغريبيات الحيوية، الكيمياء المناعية، وكيمياء السرطان والمختبر.',
      order: 3,
      icon: 'dna',
    }),
  ],
  parts: [
    // ---- ANATOMY Y3 (Sem 5) ----
    makePart({
      id: 'part-y3-anat-hn-emb',
      yearId: Y3,
      subjectId: ANAT_Y3,
      titleAr: 'تشريح الرأس والرقبة وأجنتهما',
      titleEn: 'Head & Neck & Its Embryology',
      description: 'الجمجمة، مثلثات الرقبة، الأعصاب القحفية، وتطور الأقواس البلعومية.',
      order: 1,
      xpBonus: 45,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y3-anat-neuro-hist',
      yearId: Y3,
      subjectId: ANAT_Y3,
      titleAr: 'التشريح العصبي وأنسجة الغدد الصماء والجهاز العصبي',
      titleEn: 'Neuroanatomy & Endocrine/CNS Histology',
      description: 'القشرة المخية، جذع الدماغ، المخيخ، النخاع الشوكي، وبنية العصبون وأنسجة الغدد الصماء.',
      order: 2,
      xpBonus: 50,
      requirePreviousPart: true,
    }),

    // ---- PHYSIOLOGY Y3 (Sem 5) ----
    makePart({
      id: 'part-y3-phys-endo',
      yearId: Y3,
      subjectId: PHYS_Y3,
      titleAr: 'فسيولوجيا الغدد الصماء',
      titleEn: 'Endocrine System',
      description: 'محور الوطاء-النخامى، الدرقية، الكظر، جارات الدرق، والبنكرياس الصمّاوي.',
      order: 1,
      xpBonus: 45,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y3-phys-repro',
      yearId: Y3,
      subjectId: PHYS_Y3,
      titleAr: 'فسيولوجيا الجهاز التناسلي',
      titleEn: 'Reproductive System',
      description: 'الدورة الشهرية وتنظيمها الهرموني، تكوين النطاف، والحمل والولادة والإرضاع.',
      order: 2,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y3-phys-cns',
      yearId: Y3,
      subjectId: PHYS_Y3,
      titleAr: 'فسيولوجيا الجهاز العصبي المركزي',
      titleEn: 'Central Nervous System',
      description: 'المسارات الحسية والحركية، المنعكسات الشوكية، المخيخ، العقد القاعدية، والنوم والذاكرة.',
      order: 3,
      xpBonus: 50,
      requirePreviousPart: true,
    }),

    // ---- BIOCHEMISTRY Y3 (Sem 5) ----
    makePart({
      id: 'part-y3-bio-genetics',
      yearId: Y3,
      subjectId: BIO_Y3,
      titleAr: 'الوراثة والبيولوجيا الجزيئية',
      titleEn: 'Genetics & Molecular Biology',
      description: 'تضاعف DNA، النسخ، الترجمة، تنظيم التعبير الجيني، والطفرات والتقنيات الجزيئية.',
      order: 1,
      xpBonus: 45,
      requirePreviousPart: false,
    }),
    makePart({
      id: 'part-y3-bio-horm-xeno',
      yearId: Y3,
      subjectId: BIO_Y3,
      titleAr: 'الهرمونات وأيض الغريبيات الحيوية',
      titleEn: 'Hormones & Xenobiotics Metabolism',
      description: 'آليات عمل الهرمونات (الثواني الرسولية والنووية)، والمرحلتان الأولى والثانية لأيض الأدوية والسموم.',
      order: 2,
      xpBonus: 40,
      requirePreviousPart: true,
    }),
    makePart({
      id: 'part-y3-bio-immuno-cancer',
      yearId: Y3,
      subjectId: BIO_Y3,
      titleAr: 'الكيمياء المناعية وكيمياء السرطان والمختبر',
      titleEn: 'Immunochemistry, Cancer & Laboratory Biochemistry',
      description: 'بنية الأجسام المضادة، الجينات المسرطنة وكابحات الأورام، وواسمات الأورام والتحاليل المخبرية.',
      order: 3,
      xpBonus: 45,
      requirePreviousPart: true,
    }),
  ],
  lessons: [
    // ---- ANAT Y3: HEAD & NECK + EMBRYOLOGY ----
    makeLesson({
      id: 'les-y3-anat-hn-1',
      yearId: Y3,
      subjectId: ANAT_Y3,
      partId: 'part-y3-anat-hn-emb',
      titleAr: 'الجمجمة والأقواس البلعومية والأعصاب القحفية',
      titleEn: 'Skull, Pharyngeal Arches & Cranial Nerves',
      summary: 'عظام الجمجمة وثقوبها، ومشتقات الأقواس البلعومية العصبية.',
      order: 1,
      references: ['Moore’s Clinically Oriented Anatomy — Head & Neck', 'Langman’s Medical Embryology'],
      activities: [
        actDiagram(
          'hn1-diag',
          'عظام الجمجمة (Lateral View)',
          VERIFIED_MEDICAL_DIAGRAMS.skull,
          'Side view of the human skull from Gray’s Anatomy',
          [
            { x: 40, y: 24, label: 'Frontal Bone', explanation: 'العظم الجبهي ويشكل الجبهة وسقف الحجاج.' },
            { x: 42, y: 42, label: 'Pterion (أضعف نقطة)', explanation: 'التقاء 4 عظام يمر خلفه الشريان السحائي الأوسط (خطر النزف فوق الجافية).' },
            { x: 52, y: 74, label: 'Mandible (الفك السفلي)', explanation: 'العظم الوحيد المتحرك في الجمجمة ويشتق من القوس البلعومي الأول.' },
          ]
        ),
        actMatching('hn1-match', 'طابق القوس البلعومي مع عصبه القحفي', [
          ['1st Pharyngeal Arch', 'Trigeminal nerve (CN V3 — mandibular)'],
          ['2nd Pharyngeal Arch', 'Facial nerve (CN VII)'],
          ['3rd Pharyngeal Arch', 'Glossopharyngeal nerve (CN IX)'],
          ['4th & 6th Pharyngeal Arches', 'Vagus nerve (CN X — SLN & RLN)'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y3-anat-hn-final',
      yearId: Y3,
      subjectId: ANAT_Y3,
      partId: 'part-y3-anat-hn-emb',
      titleAr: 'التحدي النهائي: الرأس والرقبة وأجنتهما',
      titleEn: 'Final Challenge: Head, Neck & Embryology',
      summary: 'اختبار ختامي للجمجمة والأقواس البلعومية.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 45,
      references: ['Moore’s Clinically Oriented Anatomy'],
      activities: [
        actQuiz('hn-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'كسر منطقة الـ Pterion يؤدي غالباً لتمزق أي شريان مسبّباً نزفاً فوق الجافية (Epidural hematoma)؟',
            options: ['Internal carotid artery', 'Middle meningeal artery', 'Facial artery', 'Vertebral artery'],
            correctIndex: 1,
            explanation: 'يمر الشريان السحائي الأوسط مباشرة داخل البتيريون، وهو أضعف نقطة في جدار الجمجمة الوحشي.',
          },
        ], 70),
      ],
    }),

    // ---- ANAT Y3: NEUROANATOMY & ENDOCRINE/CNS HISTOLOGY ----
    makeLesson({
      id: 'les-y3-anat-neu-1',
      yearId: Y3,
      subjectId: ANAT_Y3,
      partId: 'part-y3-anat-neuro-hist',
      titleAr: 'بنية العصبون وأنسجة الغدد الصماء والجهاز العصبي',
      titleEn: 'Neuron Structure & CNS/Endocrine Histology',
      summary: 'مكونات العصبون، الخلايا الدبقية (Neuroglia)، والخصائص النسيجية للنخامى والدرقية والكظر.',
      order: 1,
      references: ['Junqueira’s Basic Histology — Nervous Tissue & Endocrine Glands'],
      activities: [
        actDiagram(
          'neu1-diag',
          'بنية الخلية العصبية (Complete Neuron)',
          VERIFIED_MEDICAL_DIAGRAMS.neuron,
          'Complete diagram of a multipolar neuron showing dendrites, cell body, axon, myelin sheath, and nodes of Ranvier',
          [
            { x: 22, y: 40, label: 'Dendrites (الزوائد الشجيرية)', explanation: 'تستقبل الإشارات القادمة نحو جسم الخلية.' },
            { x: 35, y: 45, label: 'Soma / Cell Body', explanation: 'يحتوي على النواة وأجسام نسل (Nissl bodies = RER).' },
            { x: 64, y: 48, label: 'Myelin Sheath', explanation: 'تنتجها Oligodendrocytes في CNS وخلايا Schwann في PNS لتسريع النقل القافز.' },
          ]
        ),
        actMatching('neu1-match', 'طابق الخلية الدبقية مع وظيفتها', [
          ['Astrocytes', 'دعم العصبونات وتشكيل الحاجز الدموي الدماغي (BBB)'],
          ['Oligodendrocytes', 'تكوين غلاف الميالين في الجهاز العصبي المركزي'],
          ['Microglia', 'الخلايا البلعمية المناعية داخل الجهاز العصبي المركزي'],
          ['Ependymal cells', 'تبطين البطينات الدماغية وإنتاج CSF'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y3-anat-neu-final',
      yearId: Y3,
      subjectId: ANAT_Y3,
      partId: 'part-y3-anat-neuro-hist',
      titleAr: 'التحدي النهائي: التشريح العصبي والأنسجة',
      titleEn: 'Final Challenge: Neuroanatomy & Histology',
      summary: 'اختبار ختامي لبنية العصبون والخلايا الدبقية والغدد.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 45,
      references: ['Junqueira’s Basic Histology'],
      activities: [
        actQuiz('neu-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي خلية دبقية مسؤولة عن تكوين غلاف الميالين في الجهاز العصبي المركزي (CNS)؟',
            options: ['Schwann cell', 'Oligodendrocyte', 'Astrocyte', 'Microglia'],
            correctIndex: 1,
            explanation: 'تنتج Oligodendrocytes الميالين في CNS (ويمكنها تغليف عدة محاور)، بينما Schwann cells في PNS.',
          },
        ], 70),
      ],
    }),

    // ---- PHYS Y3: ENDOCRINE ----
    makeLesson({
      id: 'les-y3-phys-end-1',
      yearId: Y3,
      subjectId: PHYS_Y3,
      partId: 'part-y3-phys-endo',
      titleAr: 'نظام الغدد الصماء والمحور النخامي',
      titleEn: 'Endocrine System & Hypothalamic-Pituitary Axis',
      summary: 'الغدد الصم الرئيسية، وهرمونات النخامى الأمامية والخلفية، والدرقية والكظر والبنكرياس.',
      order: 1,
      references: ['Guyton and Hall — Introduction to Endocrinology'],
      activities: [
        actDiagram(
          'pend1-diag',
          'توزيع الغدد الصماء الرئيسية في الجسم',
          VERIFIED_MEDICAL_DIAGRAMS.endocrine,
          'Diagram of the major endocrine glands in the human body',
          [
            { x: 50, y: 12, label: 'Pituitary & Hypothalamus', explanation: 'النخامى الأمامية تفرز FLAT-PEG، والخلفية تخزّن ADH والأوكسيتوسين.' },
            { x: 50, y: 24, label: 'Thyroid Gland', explanation: 'تفرز T3 وT4 لتنظيم الأيض، والكالسيتونين.' },
            { x: 50, y: 42, label: 'Adrenal Glands', explanation: 'القشرة: الألدوستيرون، الكورتيزول، الأندروجينات. اللب: الإبينفرين والنورإبينفرين.' },
          ]
        ),
        actFlashcards('pend1-fc', 'طبقات قشرة الكظر (GFR)', [
          ['Zona Glomerulosa', 'تفرز Aldosterone (المعدنية) — يحفظ Na+ ويطرح K+.', 'الأكثر سطحية'],
          ['Zona Fasciculata', 'تفرز Cortisol (السكرية) — استجابة التوتر ورفع الجلوكوز.', 'الطبقة الوسطى'],
          ['Zona Reticularis', 'تفرز الأندروجينات الكظرية (DHEA).', 'الطبقة العميقة'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y3-phys-end-final',
      yearId: Y3,
      subjectId: PHYS_Y3,
      partId: 'part-y3-phys-endo',
      titleAr: 'التحدي النهائي: الغدد الصماء',
      titleEn: 'Final Challenge: Endocrine System',
      summary: 'اختبار ختامي لمحاور الهرمونات.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Ganong’s Review of Medical Physiology'],
      activities: [
        actQuiz('pend-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي من الهرمونات التالية يُصنّع في الوطاء ويُخزّن ويُفرز من الفص الخلفي للنخامى؟',
            options: ['TSH', 'Prolactin', 'Oxytocin وADH', 'ACTH'],
            correctIndex: 2,
            explanation: 'تُصنع الأوكسيتوسين وADH في النواتين فوق البصرية وجنب البطينية في الوطاء وتنتقل محورياً للنخامى الخلفية.',
          },
        ], 70),
      ],
    }),

    // ---- PHYS Y3: REPRODUCTIVE ----
    makeLesson({
      id: 'les-y3-phys-rep-1',
      yearId: Y3,
      subjectId: PHYS_Y3,
      partId: 'part-y3-phys-repro',
      titleAr: 'الدورة الشهرية والتنظيم الهرموني التناسلي',
      titleEn: 'Menstrual Cycle & Reproductive Hormones',
      summary: 'الطور الجريبي والإباضة والطور الأصفري، وأدوار FSH وLH والإستروجين والبروجسترون.',
      order: 1,
      references: ['Guyton and Hall — Female & Male Reproductive Physiology'],
      activities: [
        actOrdering(
          'prep1-ord',
          'رتّب أحداث الدورة الشهرية',
          'من بداية الطور الجريبي حتى نهاية الطور الأصفري:',
          [
            'ارتفاع FSH يحفّز نمو الجريبات وإفراز الإستروجين',
            'تغذية راجعة إيجابية للإستروجين المرتفع تطلق ذروة LH (LH surge)',
            'حدوث الإباضة خلال 24–36 ساعة من ذروة LH',
            'تشكّل الجسم الأصفر وإفراز البروجسترون لتهيئة بطانة الرحم',
          ],
          'انخفاض البروجسترون والإستروجين بعد تراجع الجسم الأصفر (عند غياب الحمل) يؤدي لحدوث الطمث.'
        ),
        actTrueFalse(
          'prep1-tf',
          'تأثير LH surge',
          'الارتفاع المفاجئ لهرمون LH هو المحفّز المباشر لحدوث الإباضة (Ovulation).',
          true,
          'صحيح؛ تستمر ذروة LH وتسبب تمزّق الجريب الناضج وخروج البويضة الثانوية.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y3-phys-rep-final',
      yearId: Y3,
      subjectId: PHYS_Y3,
      partId: 'part-y3-phys-repro',
      titleAr: 'التحدي النهائي: الجهاز التناسلي',
      titleEn: 'Final Challenge: Reproductive System',
      summary: 'اختبار ختامي للدورة الشهرية والهرمونات التناسلية.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Guyton and Hall Textbook of Medical Physiology'],
      activities: [
        actQuiz('prep-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي خلية في الخصية تستجيب لهرمون LH لإنتاج التستوستيرون؟',
            options: ['خلايا سيرتولي (Sertoli)', 'خلايا لايديغ (Leydig)', 'الخلايا المنوية الأولية', 'خلايا الجريب'],
            correctIndex: 1,
            explanation: 'تحفّز LH خلايا Leydig لإفراز التستوستيرون، بينما تحفّز FSH خلايا Sertoli لتدعيم تكوين النطاف.',
          },
        ], 70),
      ],
    }),

    // ---- PHYS Y3: CNS ----
    makeLesson({
      id: 'les-y3-phys-cns-1',
      yearId: Y3,
      subjectId: PHYS_Y3,
      partId: 'part-y3-phys-cns',
      titleAr: 'المسارات الحسية والحركية والمنعكسات',
      titleEn: 'Sensory/Motor Pathways & Spinal Reflexes',
      summary: 'الفرق بين المسار الشوكي المهادي والعمود الظهري، ومقارنة UMN وLMN.',
      order: 1,
      references: ['Guyton and Hall — The Nervous System: Motor & Sensory'],
      activities: [
        actMatching('pcns1-match', 'طابق المسار أو الإصابة مع الوصف الصحيح', [
          ['Dorsal Column–Medial Lemniscus', 'الاهتزاز والوضع المفصلي واللمس الدقيق (تتصالب في النخاع المستطيل)'],
          ['Spinothalamic Tract', 'الألم والحرارة (تتصالب في الحبل الشوكي)'],
          ['Upper Motor Neuron (UMN) lesion', 'فرط منعكسات، تيبّس عضلي، وعلامة بابنسكي إيجابية'],
          ['Lower Motor Neuron (LMN) lesion', 'شلل رخو، ضمور شديد، وضعف منعكسات وحزم عضلية'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y3-phys-cns-final',
      yearId: Y3,
      subjectId: PHYS_Y3,
      partId: 'part-y3-phys-cns',
      titleAr: 'التحدي النهائي: الجهاز العصبي المركزي',
      titleEn: 'Final Challenge: CNS Physiology',
      summary: 'اختبار ختامي للمسارات والمنعكسات.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 45,
      references: ['Ganong’s Review of Medical Physiology'],
      activities: [
        actQuiz('pcns-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أين تتصالب ألياف المسار الشوكي المهادي الناقل للألم والحرارة؟',
            options: ['في القشرة المخية', 'في الحبل الشوكي (Anterior white commissure)', 'في المخيخ', 'في الجسر'],
            correctIndex: 1,
            explanation: 'تتصالب ألياف الألم والحرارة خلال 1–2 قطعة داخل الحبل الشوكي عبر الصوار الأبيض الأمامي.',
          },
        ], 70),
      ],
    }),

    // ---- BIO Y3: GENETICS & MOLECULAR BIOLOGY ----
    makeLesson({
      id: 'les-y3-bio-gen-1',
      yearId: Y3,
      subjectId: BIO_Y3,
      partId: 'part-y3-bio-genetics',
      titleAr: 'بنية DNA والتضاعف والنسخ والترجمة',
      titleEn: 'DNA Structure, Replication, Transcription & Translation',
      summary: 'العقيدة المركزية للبيولوجيا الجزيئية وإنزيمات التضاعف والنسخ والشفرة الوراثية.',
      order: 1,
      references: ['Lippincott Illustrated Reviews: Biochemistry — Molecular Biology'],
      activities: [
        actDiagram(
          'bgen1-diag',
          'البنية الكيميائية للـ DNA',
          VERIFIED_MEDICAL_DIAGRAMS.dna,
          'Chemical structure diagram of DNA double helix showing sugar-phosphate backbone and complementary base pairs',
          [
            { x: 20, y: 45, label: 'Sugar-Phosphate Backbone', explanation: 'روابط فوسفو ثنائية الإستر (3′→5′) بين الديوكسي ريبوز والفوسفات.' },
            { x: 50, y: 35, label: 'Base Pairs (A=T, G≡C)', explanation: 'يرتبط A مع T برابطتين هيدروجينيتين، وG مع C بثلاث روابط أكثر ثباتاً.' },
          ]
        ),
        actOrdering(
          'bgen1-ord',
          'رتّب مراحل العقيدة المركزية للبيولوجيا الجزيئية',
          'من الجين داخل النواة حتى البروتين الوظيفي:',
          ['تضاعف DNA (Replication)', 'نسخ DNA إلى mRNA (Transcription)', 'معالجة mRNA (Capping, Poly-A, Splicing)', 'ترجمة mRNA على الريبوسوم إلى سلسلة ببتيدية (Translation)'],
          'تحدث المعالجة فقط في حقيقيات النوى قبل مغادرة mRNA للنواة.'
        ),
      ],
    }),
    makeLesson({
      id: 'les-y3-bio-gen-final',
      yearId: Y3,
      subjectId: BIO_Y3,
      partId: 'part-y3-bio-genetics',
      titleAr: 'التحدي النهائي: البيولوجيا الجزيئية',
      titleEn: 'Final Challenge: Genetics & Molecular Biology',
      summary: 'اختبار ختامي للتضاعف والنسخ والترجمة.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Harper’s Illustrated Biochemistry'],
      activities: [
        actQuiz('bgen-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي كودون بدء (Start codon) يُترجم عادةً إلى الميثيونين في حقيقيات النوى؟',
            options: ['UAA', 'UAG', 'AUG', 'UGA'],
            correctIndex: 2,
            explanation: 'AUG هو كودون البدء ويرمز للميثيونين، بينما UAA وUAG وUGA كودونات إيقاف.',
          },
        ], 70),
      ],
    }),

    // ---- BIO Y3: HORMONES & XENOBIOTICS ----
    makeLesson({
      id: 'les-y3-bio-hx-1',
      yearId: Y3,
      subjectId: BIO_Y3,
      partId: 'part-y3-bio-horm-xeno',
      titleAr: 'آليات عمل الهرمونات وأيض الغريبيات الحيوية',
      titleEn: 'Hormone Signaling & Xenobiotics Metabolism',
      summary: 'الثواني الرسولية (cAMP, IP3/DAG)، والمستقبلات النووية، والمرحلتان Phase I وPhase II للأدوية.',
      order: 1,
      references: ['Harper’s Illustrated Biochemistry — Hormone Action & Xenobiotics'],
      activities: [
        actReading('bhx1-read', 'مرحلتي أيض الغريبيات الحيوية في الكبد', [
          { kind: 'list', items: [
            'Phase I (التفعيل/الأكسدة والاختزال والتحلل المائي): تعتمد غالباً على عائلة إنزيمات Cytochrome P450 (CYP450) لتحويل المركب إلى أكثر قطبية.',
            'Phase II (الاقتران — Conjugation): ربط المركب بجزيئات ذائبة في الماء مثل Glucuronic acid أو Sulfate أو Glutathione أو Acetyl لتسهيل إطراحه.',
          ]},
        ]),
        actMatching('bhx1-match', 'طابق الهرمون مع آلية الإشارة الرئيسية', [
          ['Glucagon & β-adrenergic', 'Gs → زيادة cAMP وتنشيط PKA'],
          ['α1-adrenergic & Oxytocin', 'Gq → IP3/DAG وإطلاق Ca2+'],
          ['Cortisol & Thyroid (T3/T4)', 'مستقبلات داخل خلوية/نووية تنظم النسخ'],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y3-bio-hx-final',
      yearId: Y3,
      subjectId: BIO_Y3,
      partId: 'part-y3-bio-horm-xeno',
      titleAr: 'التحدي النهائي: الهرمونات والغريبيات الحيوية',
      titleEn: 'Final Challenge: Hormones & Xenobiotics',
      summary: 'اختبار ختامي لآليات الإشارة وأيض الأدوية.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 40,
      references: ['Harper’s Illustrated Biochemistry'],
      activities: [
        actQuiz('bhx-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي تفاعل ينتمي إلى المرحلة الثانية (Phase II) في أيض الأدوية داخل الكبد؟',
            options: ['الأكسدة عبر CYP450', 'الاقتران بحمض الغلوكوروني (Glucuronidation)', 'التحلل المائي', 'الاختزال'],
            correctIndex: 1,
            explanation: 'تفاعلات الاقتران (Glucuronidation, Sulfation, Acetylation, Glutathione) تمثّل Phase II وتجعل المركب ذائباً في الماء للإطراح.',
          },
        ], 70),
      ],
    }),

    // ---- BIO Y3: IMMUNOCHEMISTRY, CANCER & LAB BIOCHEMISTRY ----
    makeLesson({
      id: 'les-y3-bio-ic-1',
      yearId: Y3,
      subjectId: BIO_Y3,
      partId: 'part-y3-bio-immuno-cancer',
      titleAr: 'الكيمياء المناعية وكيمياء السرطان والمختبر',
      titleEn: 'Immunochemistry, Cancer & Lab Markers',
      summary: 'بنية الجسم المضاد، الفرق بين Oncogenes وTumor suppressors، وأهم التحاليل السريرية.',
      order: 1,
      references: ['Harper’s Illustrated Biochemistry — Cancer & Clinical Biochemistry'],
      activities: [
        actDiagram(
          'bic1-diag',
          'البنية الأساسية للجسم المضاد (Immunoglobulin)',
          VERIFIED_MEDICAL_DIAGRAMS.antibody,
          'Basic structure of an immunoglobulin showing heavy chains, light chains, Fab region, and Fc region',
          [
            { x: 35, y: 24, label: 'Fab Region (Antigen Binding)', explanation: 'الجزء المتغير المسؤول عن الارتباط النوعي بالمستضد.' },
            { x: 50, y: 74, label: 'Fc Region (Constant)', explanation: 'يرتبط بالخلايا المناعية ويفعّل جملة المتمّمة (Complement).' },
          ]
        ),
        actFlashcards('bic1-fc', 'واسمات الأورام والتحاليل الأساسية', [
          ['Proto-oncogene vs Tumor Suppressor', 'الجين المسرطن يكفي طفرة في أليل واحد (Dominant)، بينما كابح الورم مثل p53/Rb يتطلب غالباً تعطيل الأليلين.', ''],
          ['Troponin I / T', 'أدق واسم مخبري لتشخيص احتشاء عضلة القلب الحاد.', ''],
          ['AFP (Alpha-fetoprotein)', 'يرتفع في سرطان الكبد الأولي (HCC) وبعض أورام الخلايا الجرثومية.', ''],
        ]),
      ],
    }),
    makeLesson({
      id: 'les-y3-bio-ic-final',
      yearId: Y3,
      subjectId: BIO_Y3,
      partId: 'part-y3-bio-immuno-cancer',
      titleAr: 'التحدي النهائي: المناعة والسرطان والمختبر',
      titleEn: 'Final Challenge: Immunochemistry, Cancer & Lab',
      summary: 'اختبار ختامي لبنية الأجسام المضادة والواسمات المخبرية.',
      order: 2,
      isFinalChallenge: true,
      xpReward: 45,
      references: ['Harper’s Illustrated Biochemistry'],
      activities: [
        actQuiz('bic-fin-qc', 'أسئلة الإتقان', [
          {
            prompt: 'أي جزء من الجسم المضاد (IgG) يرتبط نوعياً بالمستضد (Antigen)؟',
            options: ['Fc region', 'Fab region', 'السلسلة الثقيلة فقط', 'جسر ثاني الكبريتيد'],
            correctIndex: 1,
            explanation: 'منطقة Fab (Fragment antigen-binding) تحتوي على المناطق المتغيرة للسلسلتين الخفيفة والثقيلة وترتبط بالمستضد.',
          },
        ], 70),
      ],
    }),
  ],
};
