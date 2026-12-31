# دليل بنية استيراد JSON لميزة «رحلتك في الطب»

هذا المستند يوثق **أسماء الحقول الفعلية** كما هي معرّفة في `src/types/journey.ts`، والحدود الصارمة المطبّقة في `firestore.rules` و `firebase-blueprint.json`، وآلية التحقق والاستيراد الآمن في `src/features/journey/seeds/journeyJsonImporter.ts`.

---

## 1. البنية الهرمية الرئيسية للملف (Schema Version 1)

```json
{
  "schemaVersion": 1,
  "year": {
    "id": "year-1",
    "yearNumber": 1,
    "nameAr": "السنة الأولى",
    "nameEn": "Year 1"
  },
  "subject": {
    "id": "subj-anatomy-ankqp",
    "nameAr": "التشريح",
    "nameEn": "Anatomy",
    "description": "وصف مختصر للمادة",
    "icon": "book",
    "order": 1
  },
  "parts": [
    {
      "id": "part-example-1",
      "titleAr": "عنوان الوحدة بالعربية",
      "titleEn": "Unit Title in English",
      "description": "وصف الوحدة",
      "order": 1,
      "xpBonus": 30,
      "requirePreviousPart": true,
      "lessons": [
        {
          "id": "lesson-example-1",
          "titleAr": "عنوان الدرس بالعربية",
          "titleEn": "Lesson Title in English",
          "summary": "ملخص الدرس",
          "order": 1,
          "isFinalChallenge": false,
          "xpReward": 20,
          "estimatedMinutes": 8,
          "requirePreviousLesson": true,
          "references": ["Gray's Anatomy for Students"],
          "activities": []
        }
      ]
    }
  ]
}
```

> يدعم المستورد أيضاً الصيغ البديلة للتوافق الرجعي: حزمة مسطحة `{ subjects, parts, lessons }`، أو مصفوفة دروس `lessons[]`، أو درس/وحدة/مادة مفردة.

---

## 2. المواد الموجودة حالياً في السنة الأولى

عند إضافة وحدات أو دروس جديدة لمواد السنة الأولى الحالية، استخدم أحد المعرّفات التالية داخل `subject.id` (أو اختر المادة من القائمة في نافذة الاستيراد):

| المادة | المعرّف (`subject.id`) |
| --- | --- |
| التشريح (Anatomy) | `subj-anatomy-ankqp` |
| الفسيولوجي (Physiology) | `subj-physiology-b5s10` |
| البايوكيمستري (Biochemistry) | `subj-biochemistry-1176r` |

> المستورد يتخطى إعادة إنشاء أي مادة موجودة مسبقاً ولا يعدّل عليها أو يحذفها، ويضيف فقط الوحدات والدروس الجديدة ذات المعرّفات غير الموجودة بحالة `draft`.

---

## 3. القواعد والحدود العامة (`firestore.rules`)

| القاعدة | القيمة المسموحة |
| --- | --- |
| صيغة المعرّفات (`id`) | أحرف إنجليزية وأرقام و `_` و `-` فقط (`^[a-zA-Z0-9_-]+$`)، طول `1..128`. عند غيابه يتم توليده عبر `buildSafeJourneyId` مع تحذير. |
| منع التكرار | لا يُسمح بتكرار `id` للوحدات أو الدروس ضمن الملف الواحد أو عبر عدة ملفات مرفوعة معاً، ولا تكرار `id` النشاط داخل الدرس. |
| `schemaVersion` | `1` |
| حجم ملف JSON | بحد أقصى `5 MB` لكل ملف |
| عدد الأنشطة في الدرس (`activities.length`) | `0..40` |
| عدد المراجع في الدرس (`references.length`) | `0..30` |
| حجم وثيقة الدرس الكاملة | يجب أن يكون **أقل من `1 MB`** (`1,000,000` بايت). يظهر تحذير عند `750 KB`. |
| `xpReward` (الدرس) | عدد صحيح من `0` إلى `500` |
| `xpBonus` (الوحدة) | عدد صحيح من `0` إلى `500` |
| `estimatedMinutes` (الدرس) | عدد صحيح من `1` إلى `180` |
| `order` (المادة/الوحدة/الدرس) | رقم من `0` إلى `1000` |
| روابط الصور (`coverImage`, `imageUrl`, `frontImageUrl`, `backImageUrl`, `attachments[].url`) | رابط `http://` أو `https://` صالح، أو `data:image/(jpeg|jpg|png|webp|gif);base64,...` بطول لا يتجاوز `350,000` حرف. |
| `status` | يتم إجباره دائماً على `'draft'` عند الحفظ (لا يوجد نشر تلقائي). |
| `isDemo` | يتم إجباره دائماً على `false`. |
| `previousLessonId` / `previousPartFinalLessonId` | تُحسب تلقائياً بعد الاستيراد عبر `JourneyService.syncSubjectCountsAndPrerequisites(subjectId)`. |

---

## 4. حقول الكيانات الأساسية

### `JourneySubject` (`subject` أو `subjects[]`)
| الحقل | النوع | مطلوب؟ | الحدود |
| --- | --- | --- | --- |
| `id` | `string` | اختياري (يُولّد تلقائياً) | `1..128` آمن |
| `yearId` | `string` | يُستنتج من `year.id` أو الاختيار في الواجهة | `1..128` آمن |
| `nameAr` | `string` | نعم (إلا عند الإشارة لمعرّف مادة موجودة) | `1..200` |
| `nameEn` | `string` | نعم (إلا عند الإشارة لمعرّف مادة موجودة) | `1..200` |
| `description` | `string` | لا | `0..2000` |
| `coverImage` | `string` | لا | رابط صورة آمن `<= 350,000` |
| `icon` | `string` | لا (افتراضي `'book'`) | `0..80` |
| `order` | `number` | لا (يُسند تسلسلياً) | `0..1000` |
| `status` | `'draft' \| 'published'` | يُفرض `'draft'` | — |
| `partsCount` / `lessonsCount` | `number` | يُصفّر ثم يُحدّث عبر sync | — |
| `createdAt` / `updatedAt` | `string` (ISO) | اختياري | `1..50` |

### `JourneyPart` (`parts[]`)
| الحقل | النوع | مطلوب؟ | الحدود |
| --- | --- | --- | --- |
| `id` | `string` | اختياري (يُولّد تلقائياً) | `1..128` آمن |
| `yearId` | `string` | يُستنتج من الأعلى | `1..128` آمن |
| `subjectId` | `string` | يُستنتج من الأعلى | `1..128` آمن |
| `titleAr` | `string` | نعم | `1..240` |
| `titleEn` | `string` | لا | `0..240` |
| `description` | `string` | لا | `0..2000` |
| `coverImage` | `string` | لا | رابط صورة آمن `<= 350,000` |
| `order` | `number` | لا | `0..1000` |
| `status` | `'draft' \| 'published'` | يُفرض `'draft'` | — |
| `xpBonus` | `integer` | لا (افتراضي `30`) | `0..500` |
| `requirePreviousPart` | `boolean` | لا (افتراضي `true`) | — |
| `lessons` | `JourneyLesson[]` | اختياري (داخل البنية الهرمية) | — |

### `JourneyLesson` (`parts[].lessons[]` أو `lessons[]`)
| الحقل | النوع | مطلوب؟ | الحدود |
| --- | --- | --- | --- |
| `id` | `string` | اختياري (يُولّد تلقائياً) | `1..128` آمن |
| `yearId` / `subjectId` / `partId` | `string` | تُستنتج من الأعلى | `1..128` آمن |
| `titleAr` | `string` | نعم | `1..250` |
| `titleEn` | `string` | لا | `0..250` |
| `summary` | `string` | لا | `0..2000` |
| `order` | `number` | لا | `0..1000` |
| `isFinalChallenge` | `boolean` | لا (افتراضي `false`) | — |
| `status` | `'draft' \| 'published'` | يُفرض `'draft'` | — |
| `xpReward` | `integer` | لا (افتراضي `20` أو `40` للنهائي) | `0..500` |
| `estimatedMinutes` | `integer` | لا (افتراضي `5` أو `7` للنهائي) | `1..180` |
| `requirePreviousLesson` | `boolean` | لا (افتراضي `true`) | — |
| `references` | `string[]` | لا | `<= 30` عنصراً |
| `activities` | `JourneyActivity[]` | نعم (مصفوفة) | `<= 40` نشاطاً |

### الغلاف المشترك لكل نشاط (`JourneyActivity`)
| الحقل | النوع | مطلوب؟ | ملاحظات |
| --- | --- | --- | --- |
| `id` | `string` | اختياري (يُولّد تلقائياً) | فريد داخل الدرس |
| `type` | `JourneyActivityType` | نعم | أحد الأنواع الـ 15 أدناه |
| `title` | `string` | يُستحسن (وإلا `نشاط #N`) | `<= 250` |
| `instructions` | `string` | لا | `<= 1000` |
| `order` | `number` | لا | يُعاد ترقيمه `1..N` |
| `xpReward` | `number` | لا | يُقصّ في نطاق `0..200` |
| `status` | `'draft' \| 'published'` | لا | — |
| `data` | `JourneyActivityData` | نعم | يختلف حسب `type` |

---

## 5. السؤال المدمج القابل لإعادة الاستخدام (`JourneyEmbeddedQuestion`)

يُستخدم داخل `timed_challenge.items[]`، و`clinical_case.stages[].question`، و`unit_review.extraItems[]`، و`legendary_challenge.extraItems[]`.

| الحقل | النوع | مطلوب؟ | ملاحظات |
| --- | --- | --- | --- |
| `id` | `string` | اختياري (يُولّد تلقائياً) | آمن `1..128` |
| `kind` | `'mcq' \| 'true_false' \| 'fill_blank' \| 'image_id'` | نعم | يحدد الحقول المطلوبة |
| `prompt` | `string` | نعم | `<= 2000` |
| `explanation` | `string` | نعم | نص (يُسمح بسلسلة فارغة أو تفسير `<= 3000`) |
| `imageUrl` | `string` | **نعم إذا `kind === 'image_id'`**، اختياري لغيره | رابط آمن |
| `imageCaption` | `string` | لا | `<= 500` |
| `medicalTermEn` | `string` | لا | `<= 200` |
| `topicTag` | `string` | لا | `<= 180` |
| `sourceLessonId` / `sourceLessonTitle` / `sourceActivityId` / `sourceActivityType` | `string` | لا | للربط المرجعي |
| `options` | `string[]` | **نعم لـ `mcq` و `image_id`** | عنصران نصيان غير فارغين على الأقل |
| `correctIndex` | `integer` | **نعم لـ `mcq` و `image_id`** | `0 <= correctIndex < options.length` |
| `correctBoolean` | `boolean` | **نعم لـ `true_false`** | `true` أو `false` |
| `promptTemplate` | `string` | **نعم لـ `fill_blank`** | يجب أن يحتوي على `___` |
| `blanks` | `JourneyFillBlankSlot[]` | **نعم لـ `fill_blank`** | `{ id, acceptedAnswers: string[] }[]` غير فارغة |
| `inputMode` | `'type' \| 'word_bank'` | اختياري لـ `fill_blank` (افتراضي `'type'`) | يفضّل `wordBank[]` مع `word_bank` |
| `wordBank` | `string[]` | لا | كلمات مقترحة للبنك |

---

## 6. جميع أنواع الأنشطة الـ 15 (`JourneyActivityType`)

### 1) `reading`
- `data.blocks[]` (مطلوب، غير فارغ)، كل كتلة:
  - `kind`: `'heading' | 'paragraph' | 'callout' | 'list' | 'table' | 'image'`
  - `heading` / `paragraph` / `callout` → تتطلب `text`
  - `list` → تتطلب `items: string[]` غير فارغة
  - `table` → تتطلب `tableHeaders: string[]` و `tableRows: string[][]`
  - `image` → تتطلب `imageUrl` (آمن) مع `caption?`
- `data.references?: string[]`

### 2) `flashcards`
- `data.cards[]` (مطلوب، غير فارغ)، كل بطاقة:
  - `id` (يُولّد عند غيابه)، `front` (مطلوب)، `back` (مطلوب)، `hint?`، `frontImageUrl?`، `backImageUrl?`

### 3) `matching`
- `data.pairs[]` (مطلوب، غير فارغ)، كل زوج:
  - `id`، `term` (مطلوب)، `definition` (مطلوب)
- `data.categoryLabel?: string`
- `data.allowRetry?: boolean`

### 4) `diagram_label`
- `data.imageUrl` (مطلوب، رابط آمن)
- `data.altText?: string`
- `data.caption?: string`
- `data.mode?: 'explore' | 'quiz'`
- `data.pins[]` (مطلوب، غير فارغ)، كل دبوس:
  - `id`، `xPercent` (`0..100`)، `yPercent` (`0..100`)، `label` (مطلوب)، `explanation?`

### 5) `ordering`
- `data.prompt?: string`
- `data.explanation?: string`
- `data.steps[]` (مطلوب، **خطوتان على الأقل** بالترتيب الصحيح)، كل خطوة:
  - `id`، `text` (مطلوب)

### 6) `true_false`
يقبل أحد الشكلين أو كليهما:
- **عبارة مفردة**: `statement` (مطلوب)، `correctAnswer` (`boolean` مطلوب)، `explanation` (`string` مطلوب)
- **أو مصفوفة عبارات**: `statements[]` غير فارغة، كل عنصر `{ id, statement, correctAnswer: boolean, explanation, imageUrl?, imageCaption?, medicalTermEn?, topicTag? }`
- حقول اختيارية: `challengeStyle?: 'statement' | 'spot_error' | 'clinical' | 'diagram' | 'concept' | 'final'`، `imageUrl?`، `imageCaption?`، `medicalTermEn?`، `context?`

### 7) `quick_challenge`
- `data.passScorePercent`: رقم `0..100` (مطلوب)
- `data.items[]` (مطلوب، غير فارغ)، كل سؤال:
  - `id`، `prompt` (مطلوب)، `options` (`2..4` خيارات نصية غير فارغة)، `correctIndex` (عدد صحيح `0..options.length-1`)، `explanation` (`string` مطلوب)

### 8) `medical_mcq`
- `data.passScorePercent?`: رقم `0..100`
- `data.items[]` (مطلوب، غير فارغ)، كل سؤال:
  - `id`، `prompt` (مطلوب)، `options` (`2..6` خيارات نصية غير فارغة)، `correctIndex` (عدد صحيح `0..options.length-1`)، `explanation` (`string` مطلوب)، `imageUrl?`، `imageCaption?`، `medicalTermEn?`، `topicTag?`

### 9) `fill_blank`
- `data.items[]` (مطلوب، غير فارغ)، كل عنصر:
  - `id`، `promptTemplate` (مطلوب ويحتوي `___` لكل فراغ)، `blanks: { id, acceptedAnswers: string[] }[]` (غير فارغة)، `inputMode: 'type' | 'word_bank'` (مطلوب)، `wordBank?: string[]`، `explanation` (`string` مطلوب)، `imageUrl?`، `medicalTermEn?`، `topicTag?`

### 10) `image_identification`
- `data.passScorePercent?`: رقم `0..100`
- `data.items[]` (مطلوب، غير فارغ)، كل سؤال:
  - `id`، `imageUrl` (مطلوب، آمن)، `imageCaption?`، `prompt` (مطلوب)، `options` (`2+` خيارات نصية غير فارغة)، `correctIndex` (عدد صحيح `0..options.length-1`)، `explanation` (`string` مطلوب)، `categoryTag?`

### 11) `timed_challenge`
- `data.totalSeconds`: رقم `1..7200` (مطلوب)
- `data.perQuestionSeconds?: number`
- `data.passScorePercent`: رقم `0..100` (مطلوب)
- `data.autoAdvance?: boolean`
- `data.sourceLessonIds?: string[]`
- `data.items[]`: مصفوفة `JourneyEmbeddedQuestion` غير فارغة

### 12) `clinical_case`
- `data.patientInfo`: كائن `{ age?, gender?, title? }` (مطلوب)
- `data.chiefComplaint`: `string` (مطلوب)
- `data.hpi`: `string` (مطلوب)
- `data.clinicalFindings`: `string` (مطلوب)
- `data.labResults`: `string` (مطلوب)
- `data.attachments?`: `{ url, caption? }[]` (روابط آمنة)
- `data.summaryNote?: string`
- `data.stages[]` (مطلوب، مرحلة واحدة على الأقل)، كل مرحلة:
  - `id`، `title` (مطلوب)، `revealSection?: 'hpi' | 'findings' | 'labs' | 'attachments' | 'none'`، `extraNote?`، `question: JourneyEmbeddedQuestion` (مطلوب)

### 13) `mistakes_review`
- `data.scope`: `'lesson' | 'part' | 'subject'` (مطلوب)
- `data.maxItems?`: رقم `1..100`
- `data.emptyMessage?: string`

### 14) `unit_review`
- `data.sourceLessonIds`: `string[]` (مطلوب)
- `data.shuffleQuestions`: `boolean` (مطلوب)
- `data.passScorePercent`: رقم `0..100` (مطلوب)
- `data.maxQuestions?: number`
- `data.extraItems?: JourneyEmbeddedQuestion[]`

### 15) `legendary_challenge`
- `data.sourceLessonIds`: `string[]` (مطلوب)
- `data.passScorePercent`: رقم `0..100` (مطلوب)
- `data.maxAttempts`: عدد صحيح `1..50` (مطلوب)
- `data.shuffleQuestions`: `boolean` (مطلوب)
- `data.extraItems?: JourneyEmbeddedQuestion[]`

---

## 7. ضمانات الأمان أثناء الحفظ

1. **للمشرف فقط**: يفحص المستورد `AdminAuthService.isAuthenticated()` قبل أي كتابة، وقواعد `firestore.rules` تمنع أي غير مشرف من الكتابة.
2. **التحقق قبل أي كتابة**: يُمنع الضغط على «حفظ كمسودات» عند وجود أي خطأ واحد.
3. **مسودات فقط (`draft`)**: كل مادة أو وحدة أو درس مستورد يُكتب بقيمة `status: "draft"`.
4. **ممنوع الكتابة فوق أو حذف الموجود**: يفحص كل معرّف بـ `getDoc()`، وأي عنصر موجود مسبقاً يتم **تخطيه** وإحصاؤه في خانة «المتخطى».
5. **دفعات آمنة وقابلة للاستئناف**: تُقسّم الكتابات عبر `writeBatch` بحد أقصى `25` عملية أو `3.5 MB` لكل دفعة، لذا يمكن إعادة استيراد نفس الملف بعد أي فشل دون أي تكرار أو ضرر.
6. **مزامنة تلقائية**: بعد انتهاء الحفظ يُستدعى `JourneyService.syncSubjectCountsAndPrerequisites(subjectId)` لكل مادة متأثرة.

---

## 8. ملف المثال الجاهز

راجع `/sample-journey.json` في جذر المشروع؛ يحتوي على درس نموذجي يضم **جميع أنواع الأنشطة الـ 15** وجميع أنواع `JourneyEmbeddedQuestion` الأربعة، ويمر من التحقق بدون أي أخطاء.
