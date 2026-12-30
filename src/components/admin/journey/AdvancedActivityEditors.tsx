import React from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import {
  JourneyActivity,
  JourneyClinicalCaseActivityData,
  JourneyEmbeddedQuestion,
  JourneyEmbeddedQuestionKind,
  JourneyFillBlankActivityData,
  JourneyImageIdActivityData,
  JourneyLegendaryChallengeActivityData,
  JourneyLesson,
  JourneyMedicalMcqActivityData,
  JourneyMistakesReviewActivityData,
  JourneyTimedChallengeActivityData,
  JourneyUnitReviewActivityData,
} from '../../../types/journey';

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

interface AdvancedActivityEditorProps {
  activity: JourneyActivity;
  unitLessons: JourneyLesson[];
  uploading: boolean;
  onUploadImage: (file: File, onUrl: (url: string) => void) => Promise<void>;
  onChangeData: (nextData: JourneyActivity['data']) => void;
}

const ImageUrlOrUpload: React.FC<{
  value?: string;
  placeholder?: string;
  uploading: boolean;
  onChange: (url: string) => void;
  onUpload: (file: File, onUrl: (url: string) => void) => Promise<void>;
}> = ({ value, placeholder = 'رابط صورة https:// أو ارفع ملفاً', uploading, onChange, onUpload }) => (
  <div className="flex flex-wrap gap-2 items-center">
    <input
      type="url"
      dir="ltr"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
    />
    <label className="px-3 py-1.5 rounded-xl bg-[#071A3D] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
      <Upload className="w-3.5 h-3.5" />
      {uploading ? 'جارٍ الرفع...' : 'رفع'}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onUpload(f, onChange);
        }}
      />
    </label>
  </div>
);

const SourceLessonsPicker: React.FC<{
  unitLessons: JourneyLesson[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  label?: string;
}> = ({ unitLessons, selectedIds, onChange, label = 'اختر الدروس المصدرية داخل الوحدة لإعادة استخدام أسئلتها:' }) => (
  <div className="space-y-2 p-3 rounded-2xl bg-[#F6FAFB] border border-slate-200">
    <p className="text-[11px] font-extrabold text-[#071A3D]">{label}</p>
    {unitLessons.length === 0 ? (
      <p className="text-[11px] text-slate-500">لا توجد دروس أخرى في هذه الوحدة بعد.</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
        {unitLessons.map((l) => {
          const checked = selectedIds.includes(l.id);
          return (
            <label
              key={l.id}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                checked
                  ? 'bg-[#BCEBFF]/35 border-[#16958E] text-[#071A3D]'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => {
                  const next = checked
                    ? selectedIds.filter((id) => id !== l.id)
                    : [...selectedIds, l.id];
                  onChange(next);
                }}
              />
              <span className="truncate">{l.titleAr}</span>
            </label>
          );
        })}
      </div>
    )}
    <p className="text-[10px] text-slate-500">
      عند ترك الاختيار فارغاً سيتم السحب تلقائياً من جميع دروس الوحدة المنشورة بدون تكرار البيانات في قاعدة البيانات.
    </p>
  </div>
);

const EmbeddedQuestionMiniEditor: React.FC<{
  question: JourneyEmbeddedQuestion;
  uploading: boolean;
  onUploadImage: (file: File, onUrl: (url: string) => void) => Promise<void>;
  onChange: (next: JourneyEmbeddedQuestion) => void;
}> = ({ question, uploading, onUploadImage, onChange }) => {
  const options = question.options || ['', '', '', ''];
  return (
    <div className="space-y-2.5 p-3 rounded-xl bg-white border border-slate-200">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <select
          value={question.kind}
          onChange={(e) => {
            const nextKind = e.target.value as JourneyEmbeddedQuestionKind;
            onChange({
              ...question,
              kind: nextKind,
              options:
                nextKind === 'mcq' || nextKind === 'image_id'
                  ? question.options && question.options.length >= 2
                    ? question.options
                    : ['', '', '', '']
                  : undefined,
              correctIndex: nextKind === 'mcq' || nextKind === 'image_id' ? 0 : undefined,
              correctBoolean: nextKind === 'true_false' ? true : undefined,
              promptTemplate: nextKind === 'fill_blank' ? question.prompt || '___' : undefined,
              blanks:
                nextKind === 'fill_blank'
                  ? [{ id: uid('blk'), acceptedAnswers: [''] }]
                  : undefined,
              inputMode: nextKind === 'fill_blank' ? 'type' : undefined,
            });
          }}
          className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-[#071A3D]"
        >
          <option value="mcq">اختيار من متعدد (MCQ)</option>
          <option value="true_false">صح / خطأ (True / False)</option>
          <option value="image_id">تحديد صورة (Image ID)</option>
          <option value="fill_blank">إكمال فراغ (Fill Blank)</option>
        </select>
        <input
          type="text"
          value={question.topicTag || ''}
          onChange={(e) => onChange({ ...question, topicTag: e.target.value })}
          placeholder="وسم الموضوع (اختياري)"
          className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs text-[#071A3D]"
        />
        <input
          type="text"
          dir="ltr"
          value={question.medicalTermEn || ''}
          onChange={(e) => onChange({ ...question, medicalTermEn: e.target.value })}
          placeholder="Medical term (optional)"
          className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs text-[#071A3D]"
        />
      </div>

      {question.kind === 'fill_blank' ? (
        <div className="space-y-2">
          <textarea
            rows={2}
            value={question.promptTemplate || question.prompt || ''}
            onChange={(e) =>
              onChange({ ...question, promptTemplate: e.target.value, prompt: e.target.value })
            }
            placeholder="استخدم ___ مكان كل فراغ"
            className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-[#071A3D]"
          />
          <input
            type="text"
            value={question.blanks?.[0]?.acceptedAnswers?.join('، ') || ''}
            onChange={(e) =>
              onChange({
                ...question,
                blanks: [
                  {
                    id: question.blanks?.[0]?.id || uid('blk'),
                    acceptedAnswers: e.target.value
                      .split(/[،,]/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                ],
              })
            }
            placeholder="الإجابات المقبولة مفصولة بفاصلة"
            className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-[#071A3D]"
          />
        </div>
      ) : (
        <textarea
          rows={2}
          value={question.prompt || ''}
          onChange={(e) => onChange({ ...question, prompt: e.target.value })}
          placeholder="نص السؤال..."
          className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-[#071A3D]"
        />
      )}

      {(question.kind === 'image_id' || question.kind === 'mcq') && (
        <ImageUrlOrUpload
          value={question.imageUrl}
          placeholder="رابط صورة اختياري https://..."
          uploading={uploading}
          onChange={(url) => onChange({ ...question, imageUrl: url })}
          onUpload={onUploadImage}
        />
      )}

      {(question.kind === 'mcq' || question.kind === 'image_id') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <input
                type="radio"
                name={`emb-${question.id}`}
                checked={(question.correctIndex ?? 0) === idx}
                onChange={() => onChange({ ...question, correctIndex: idx })}
              />
              <input
                type="text"
                value={opt}
                onChange={(e) => {
                  const nextOpts = [...options];
                  nextOpts[idx] = e.target.value;
                  onChange({ ...question, options: nextOpts });
                }}
                placeholder={`خيار ${idx + 1}`}
                className="flex-1 px-2.5 py-1 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      )}

      {question.kind === 'true_false' && (
        <div className="flex items-center gap-4 text-xs font-bold">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name={`embtf-${question.id}`}
              checked={question.correctBoolean === true}
              onChange={() => onChange({ ...question, correctBoolean: true })}
            />
            صحيحة (True)
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name={`embtf-${question.id}`}
              checked={question.correctBoolean === false}
              onChange={() => onChange({ ...question, correctBoolean: false })}
            />
            خطأ (False)
          </label>
        </div>
      )}

      <input
        type="text"
        value={question.explanation || ''}
        onChange={(e) => onChange({ ...question, explanation: e.target.value })}
        placeholder="التفسير العلمي الفوري بعد الإجابة"
        className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-[#071A3D]"
      />
    </div>
  );
};

export const AdvancedActivityEditors: React.FC<AdvancedActivityEditorProps> = ({
  activity,
  unitLessons,
  uploading,
  onUploadImage,
  onChangeData,
}) => {
  /* -------------------- MEDICAL MCQ -------------------- */
  if (activity.type === 'medical_mcq') {
    const data = (activity.data as JourneyMedicalMcqActivityData) || { items: [] };
    const items = Array.isArray(data.items) ? data.items : [];

    return (
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>سؤال MCQ #{idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  onChangeData({ ...data, items: items.filter((_, i) => i !== idx) })
                }
                className="text-rose-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                حذف
              </button>
            </div>
            <textarea
              rows={2}
              value={item.prompt}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, prompt: e.target.value };
                onChangeData({ ...data, items: next });
              }}
              placeholder="نص السؤال الطبي..."
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                dir="ltr"
                value={item.medicalTermEn || ''}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, medicalTermEn: e.target.value };
                  onChangeData({ ...data, items: next });
                }}
                placeholder="English term (optional)"
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <input
                type="text"
                value={item.topicTag || ''}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, topicTag: e.target.value };
                  onChangeData({ ...data, items: next });
                }}
                placeholder="تصنيف/وسم الموضوع (اختياري)"
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
            </div>
            <ImageUrlOrUpload
              value={item.imageUrl}
              placeholder="صورة مرفقة اختيارية (رابط أو رفع)"
              uploading={uploading}
              onChange={(url) => {
                const next = [...items];
                next[idx] = { ...item, imageUrl: url };
                onChangeData({ ...data, items: next });
              }}
              onUpload={onUploadImage}
            />
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-600">الخيارات (حدد الصحيح)</span>
                {item.options.length < 6 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...items];
                      next[idx] = { ...item, options: [...item.options, ''] };
                      onChangeData({ ...data, items: next });
                    }}
                    className="text-[11px] font-bold text-[#16958E] cursor-pointer"
                  >
                    + إضافة خيار
                  </button>
                )}
              </div>
              {item.options.map((opt, oIdx) => (
                <div key={oIdx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`mcq-${item.id}`}
                    checked={item.correctIndex === oIdx}
                    onChange={() => {
                      const next = [...items];
                      next[idx] = { ...item, correctIndex: oIdx };
                      onChangeData({ ...data, items: next });
                    }}
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const opts = [...item.options];
                      opts[oIdx] = e.target.value;
                      const next = [...items];
                      next[idx] = { ...item, options: opts };
                      onChangeData({ ...data, items: next });
                    }}
                    placeholder={`خيار ${oIdx + 1}`}
                    className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                  {item.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        const opts = item.options.filter((_, i) => i !== oIdx);
                        const nextCorrect = Math.min(item.correctIndex, opts.length - 1);
                        const next = [...items];
                        next[idx] = { ...item, options: opts, correctIndex: nextCorrect };
                        onChangeData({ ...data, items: next });
                      }}
                      className="text-rose-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <input
              type="text"
              value={item.explanation}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, explanation: e.target.value };
                onChangeData({ ...data, items: next });
              }}
              placeholder="التفسير العلمي الفوري بعد الإجابة *"
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChangeData({
              ...data,
              items: [
                ...items,
                {
                  id: uid('mcq'),
                  prompt: '',
                  options: ['', '', '', ''],
                  correctIndex: 0,
                  explanation: '',
                },
              ],
            })
          }
          className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          إضافة سؤال MCQ
        </button>
      </div>
    );
  }

  /* -------------------- FILL IN THE BLANK -------------------- */
  if (activity.type === 'fill_blank') {
    const data = (activity.data as JourneyFillBlankActivityData) || { items: [] };
    const items = Array.isArray(data.items) ? data.items : [];

    return (
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>فقرة فراغ #{idx + 1}</span>
              <button
                type="button"
                onClick={() => onChangeData({ items: items.filter((_, i) => i !== idx) })}
                className="text-rose-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                حذف
              </button>
            </div>
            <textarea
              rows={2}
              value={item.promptTemplate}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, promptTemplate: e.target.value };
                onChangeData({ items: next });
              }}
              placeholder="مثال: الشريان الرئيسي الخارج من البطين الأيسر هو ___ ويغذّي الجسم."
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm"
            />
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name={`fbm-${item.id}`}
                  checked={item.inputMode === 'type'}
                  onChange={() => {
                    const next = [...items];
                    next[idx] = { ...item, inputMode: 'type' };
                    onChangeData({ items: next });
                  }}
                />
                كتابة مباشرة
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name={`fbm-${item.id}`}
                  checked={item.inputMode === 'word_bank'}
                  onChange={() => {
                    const next = [...items];
                    next[idx] = { ...item, inputMode: 'word_bank' };
                    onChangeData({ items: next });
                  }}
                />
                اختيار من بنك كلمات
              </label>
            </div>
            <div className="space-y-2">
              {(item.blanks || []).map((slot, sIdx) => (
                <div key={slot.id} className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-600 shrink-0">
                    فراغ {sIdx + 1}:
                  </span>
                  <input
                    type="text"
                    value={(slot.acceptedAnswers || []).join('، ')}
                    onChange={(e) => {
                      const blanks = [...item.blanks];
                      blanks[sIdx] = {
                        ...slot,
                        acceptedAnswers: e.target.value
                          .split(/[،,]/)
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      const next = [...items];
                      next[idx] = { ...item, blanks };
                      onChangeData({ items: next });
                    }}
                    placeholder="إجابات مقبولة مفصولة بفاصلة (عربي أو إنجليزي)"
                    className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                  {item.blanks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...items];
                        next[idx] = {
                          ...item,
                          blanks: item.blanks.filter((_, i) => i !== sIdx),
                        };
                        onChangeData({ items: next });
                      }}
                      className="text-rose-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const next = [...items];
                  next[idx] = {
                    ...item,
                    blanks: [...item.blanks, { id: uid('blk'), acceptedAnswers: [] }],
                  };
                  onChangeData({ items: next });
                }}
                className="text-[11px] font-bold text-[#16958E] cursor-pointer"
              >
                + إضافة فراغ إضافي لنفس الجملة
              </button>
            </div>
            {item.inputMode === 'word_bank' && (
              <input
                type="text"
                value={(item.wordBank || []).join('، ')}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = {
                    ...item,
                    wordBank: e.target.value
                      .split(/[،,]/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  onChangeData({ items: next });
                }}
                placeholder="كلمات بنك الاختيار مفصولة بفاصلة (أضف مشتتات أيضاً)"
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
            )}
            <input
              type="text"
              value={item.explanation}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, explanation: e.target.value };
                onChangeData({ items: next });
              }}
              placeholder="التفسير بعد الإجابة"
              className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChangeData({
              items: [
                ...items,
                {
                  id: uid('fb'),
                  promptTemplate: '',
                  blanks: [{ id: uid('blk'), acceptedAnswers: [''] }],
                  inputMode: 'word_bank',
                  wordBank: [],
                  explanation: '',
                },
              ],
            })
          }
          className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          إضافة فقرة إكمال فراغ
        </button>
      </div>
    );
  }

  /* -------------------- IMAGE IDENTIFICATION -------------------- */
  if (activity.type === 'image_identification') {
    const data = (activity.data as JourneyImageIdActivityData) || { items: [] };
    const items = Array.isArray(data.items) ? data.items : [];
    return (
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>صورة طبية #{idx + 1}</span>
              <button
                type="button"
                onClick={() => onChangeData({ ...data, items: items.filter((_, i) => i !== idx) })}
                className="text-rose-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                حذف
              </button>
            </div>
            <ImageUrlOrUpload
              value={item.imageUrl}
              uploading={uploading}
              onChange={(url) => {
                const next = [...items];
                next[idx] = { ...item, imageUrl: url };
                onChangeData({ ...data, items: next });
              }}
              onUpload={onUploadImage}
            />
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt="معاينة"
                referrerPolicy="no-referrer"
                className="max-h-36 object-contain rounded-xl border border-slate-200 bg-white p-1"
              />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={item.prompt}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, prompt: e.target.value };
                  onChangeData({ ...data, items: next });
                }}
                placeholder="السؤال (مثال: ما النسيج الموضح؟)"
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <input
                type="text"
                value={item.categoryTag || ''}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, categoryTag: e.target.value };
                  onChangeData({ ...data, items: next });
                }}
                placeholder="التصنيف (Histology / Pathology / ...)"
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {item.options.map((opt, oIdx) => (
                <div key={oIdx} className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name={`imgid-${item.id}`}
                    checked={item.correctIndex === oIdx}
                    onChange={() => {
                      const next = [...items];
                      next[idx] = { ...item, correctIndex: oIdx };
                      onChangeData({ ...data, items: next });
                    }}
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const opts = [...item.options];
                      opts[oIdx] = e.target.value;
                      const next = [...items];
                      next[idx] = { ...item, options: opts };
                      onChangeData({ ...data, items: next });
                    }}
                    placeholder={`خيار ${oIdx + 1}`}
                    className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
              ))}
            </div>
            <input
              type="text"
              value={item.explanation}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, explanation: e.target.value };
                onChangeData({ ...data, items: next });
              }}
              placeholder="التفسير العلمي للصورة"
              className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChangeData({
              ...data,
              items: [
                ...items,
                {
                  id: uid('imgq'),
                  imageUrl: '',
                  prompt: '',
                  options: ['', '', '', ''],
                  correctIndex: 0,
                  explanation: '',
                },
              ],
            })
          }
          className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          إضافة سؤال صورة
        </button>
      </div>
    );
  }

  /* -------------------- TIMED CHALLENGE -------------------- */
  if (activity.type === 'timed_challenge') {
    const data = (activity.data as JourneyTimedChallengeActivityData) || {
      totalSeconds: 90,
      passScorePercent: 60,
      items: [],
    };
    const items = Array.isArray(data.items) ? data.items : [];
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">الزمن الكلي (ثانية)</label>
            <input
              type="number"
              min={15}
              max={1800}
              value={data.totalSeconds || 90}
              onChange={(e) => onChangeData({ ...data, totalSeconds: Number(e.target.value) || 90 })}
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">لكل سؤال (اختياري)</label>
            <input
              type="number"
              min={0}
              max={300}
              value={data.perQuestionSeconds || 0}
              onChange={(e) =>
                onChangeData({ ...data, perQuestionSeconds: Number(e.target.value) || 0 })
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">درجة الاجتياز %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={data.passScorePercent ?? 60}
              onChange={(e) =>
                onChangeData({ ...data, passScorePercent: Number(e.target.value) || 0 })
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#071A3D] pt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(data.autoAdvance)}
              onChange={(e) => onChangeData({ ...data, autoAdvance: e.target.checked })}
            />
            انتقال تلقائي
          </label>
        </div>

        <SourceLessonsPicker
          unitLessons={unitLessons}
          selectedIds={data.sourceLessonIds || []}
          onChange={(ids) => onChangeData({ ...data, sourceLessonIds: ids })}
          label="إعادة استخدام أسئلة من دروس الوحدة (اختياري):"
        />

        {items.map((q, idx) => (
          <div key={q.id} className="space-y-1.5 p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>سؤال إضافي #{idx + 1}</span>
              <button
                type="button"
                onClick={() => onChangeData({ ...data, items: items.filter((_, i) => i !== idx) })}
                className="text-rose-600 cursor-pointer"
              >
                حذف
              </button>
            </div>
            <EmbeddedQuestionMiniEditor
              question={q}
              uploading={uploading}
              onUploadImage={onUploadImage}
              onChange={(nextQ) => {
                const next = [...items];
                next[idx] = nextQ;
                onChangeData({ ...data, items: next });
              }}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChangeData({
              ...data,
              items: [
                ...items,
                {
                  id: uid('tcq'),
                  kind: 'mcq',
                  prompt: '',
                  options: ['', '', '', ''],
                  correctIndex: 0,
                  explanation: '',
                },
              ],
            })
          }
          className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          إضافة سؤال مخصص لتحدي السرعة
        </button>
      </div>
    );
  }

  /* -------------------- CLINICAL CASE -------------------- */
  if (activity.type === 'clinical_case') {
    const data = (activity.data as JourneyClinicalCaseActivityData) || {
      patientInfo: { age: '', gender: 'male', title: '' },
      chiefComplaint: '',
      hpi: '',
      clinicalFindings: '',
      labResults: '',
      attachments: [],
      stages: [],
    };
    const stages = Array.isArray(data.stages) ? data.stages : [];
    const attachments = Array.isArray(data.attachments) ? data.attachments : [];

    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-xs font-extrabold text-[#071A3D]">بيانات المريض والحالة السريرية</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={data.patientInfo?.title || ''}
              onChange={(e) =>
                onChangeData({
                  ...data,
                  patientInfo: { ...data.patientInfo, title: e.target.value },
                })
              }
              placeholder="عنوان الحالة (مثال: ألم صدري حاد)"
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
            />
            <input
              type="text"
              value={data.patientInfo?.age || ''}
              onChange={(e) =>
                onChangeData({
                  ...data,
                  patientInfo: { ...data.patientInfo, age: e.target.value },
                })
              }
              placeholder="العمر (مثال: 54 سنة)"
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
            />
            <select
              value={data.patientInfo?.gender || 'male'}
              onChange={(e) =>
                onChangeData({
                  ...data,
                  patientInfo: { ...data.patientInfo, gender: e.target.value },
                })
              }
              className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            >
              <option value="male">ذكر</option>
              <option value="female">أنثى</option>
            </select>
          </div>
          <input
            type="text"
            value={data.chiefComplaint}
            onChange={(e) => onChangeData({ ...data, chiefComplaint: e.target.value })}
            placeholder="الشكوى الرئيسية (Chief Complaint)"
            className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
          />
          <textarea
            rows={2}
            value={data.hpi}
            onChange={(e) => onChangeData({ ...data, hpi: e.target.value })}
            placeholder="تاريخ المرض الحالي (HPI)"
            className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
          />
          <textarea
            rows={2}
            value={data.clinicalFindings}
            onChange={(e) => onChangeData({ ...data, clinicalFindings: e.target.value })}
            placeholder="نتائج الفحص السريري (Clinical Findings)"
            className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
          />
          <textarea
            rows={2}
            value={data.labResults}
            onChange={(e) => onChangeData({ ...data, labResults: e.target.value })}
            placeholder="التحاليل والفحوصات المخبرية (Lab Results)"
            className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">صور/أشعة مرفقة (اختياري)</span>
              <button
                type="button"
                onClick={() =>
                  onChangeData({
                    ...data,
                    attachments: [...attachments, { url: '', caption: '' }],
                  })
                }
                className="text-[11px] font-bold text-[#16958E] cursor-pointer"
              >
                + إضافة صورة
              </button>
            </div>
            {attachments.map((att, aIdx) => (
              <div key={aIdx} className="space-y-1.5 p-2 rounded-xl bg-white border border-slate-200">
                <ImageUrlOrUpload
                  value={att.url}
                  uploading={uploading}
                  onChange={(url) => {
                    const next = [...attachments];
                    next[aIdx] = { ...att, url };
                    onChangeData({ ...data, attachments: next });
                  }}
                  onUpload={onUploadImage}
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={att.caption || ''}
                    onChange={(e) => {
                      const next = [...attachments];
                      next[aIdx] = { ...att, caption: e.target.value };
                      onChangeData({ ...data, attachments: next });
                    }}
                    placeholder="وصف الصورة (مثال: تخطيط قلب ECG)"
                    className="flex-1 px-2.5 py-1 rounded-lg border border-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData({
                        ...data,
                        attachments: attachments.filter((_, i) => i !== aIdx),
                      })
                    }
                    className="text-rose-500 text-xs font-bold px-2 cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stages */}
        {stages.map((st, idx) => (
          <div key={st.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>المرحلة السريرية #{idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  onChangeData({ ...data, stages: stages.filter((_, i) => i !== idx) })
                }
                className="text-rose-600 cursor-pointer"
              >
                حذف
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={st.title}
                onChange={(e) => {
                  const next = [...stages];
                  next[idx] = { ...st, title: e.target.value };
                  onChangeData({ ...data, stages: next });
                }}
                placeholder="عنوان المرحلة (مثال: التشخيص المبدئي)"
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <select
                value={st.revealSection || 'none'}
                onChange={(e) => {
                  const next = [...stages];
                  next[idx] = {
                    ...st,
                    revealSection: e.target.value as 'hpi' | 'findings' | 'labs' | 'attachments' | 'none',
                  };
                  onChangeData({ ...data, stages: next });
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
              >
                <option value="none">بدون كشف قسم إضافي</option>
                <option value="hpi">كشف تاريخ المرض (HPI)</option>
                <option value="findings">كشف الفحص السريري</option>
                <option value="labs">كشف التحاليل المخبرية</option>
                <option value="attachments">كشف المرفقات والصور</option>
              </select>
            </div>
            <EmbeddedQuestionMiniEditor
              question={st.question}
              uploading={uploading}
              onUploadImage={onUploadImage}
              onChange={(nextQ) => {
                const next = [...stages];
                next[idx] = { ...st, question: nextQ };
                onChangeData({ ...data, stages: next });
              }}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChangeData({
              ...data,
              stages: [
                ...stages,
                {
                  id: uid('stage'),
                  title: `المرحلة ${stages.length + 1}`,
                  revealSection: stages.length === 0 ? 'hpi' : stages.length === 1 ? 'findings' : 'labs',
                  question: {
                    id: uid('ccq'),
                    kind: 'mcq',
                    prompt: '',
                    options: ['', '', '', ''],
                    correctIndex: 0,
                    explanation: '',
                  },
                },
              ],
            })
          }
          className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          إضافة مرحلة جديدة للحالة السريرية
        </button>
      </div>
    );
  }

  /* -------------------- MISTAKES REVIEW -------------------- */
  if (activity.type === 'mistakes_review') {
    const data = (activity.data as JourneyMistakesReviewActivityData) || {
      scope: 'part',
      maxItems: 10,
    };
    return (
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <p className="text-xs text-slate-600 leading-relaxed">
          يعرض هذا النشاط تلقائياً الأسئلة التي أخطأ فيها الطالب نفسه فقط، ويُزيلها من قائمته بمجرد حلها بشكل صحيح دون منح XP مكرر.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">نطاق جلب الأخطاء</label>
            <select
              value={data.scope || 'part'}
              onChange={(e) =>
                onChangeData({
                  ...data,
                  scope: e.target.value as 'lesson' | 'part' | 'subject',
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            >
              <option value="lesson">الدرس الحالي فقط</option>
              <option value="part">الوحدة الحالية (Part)</option>
              <option value="subject">المادة بالكامل</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">أقصى عدد أسئلة</label>
            <input
              type="number"
              min={1}
              max={30}
              value={data.maxItems || 10}
              onChange={(e) => onChangeData({ ...data, maxItems: Number(e.target.value) || 10 })}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
        </div>
        <input
          type="text"
          value={data.emptyMessage || ''}
          onChange={(e) => onChangeData({ ...data, emptyMessage: e.target.value })}
          placeholder="رسالة عند عدم وجود أخطاء معلّقة (اختياري)"
          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs"
        />
      </div>
    );
  }

  /* -------------------- UNIT REVIEW -------------------- */
  if (activity.type === 'unit_review') {
    const data = (activity.data as JourneyUnitReviewActivityData) || {
      sourceLessonIds: [],
      shuffleQuestions: true,
      maxQuestions: 10,
      passScorePercent: 70,
    };
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">أقصى عدد أسئلة</label>
            <input
              type="number"
              min={1}
              max={50}
              value={data.maxQuestions || 10}
              onChange={(e) =>
                onChangeData({ ...data, maxQuestions: Number(e.target.value) || 10 })
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">درجة الإتقان %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={data.passScorePercent ?? 70}
              onChange={(e) =>
                onChangeData({ ...data, passScorePercent: Number(e.target.value) || 0 })
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#071A3D] pt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={data.shuffleQuestions !== false}
              onChange={(e) => onChangeData({ ...data, shuffleQuestions: e.target.checked })}
            />
            خلط الأسئلة عشوائياً
          </label>
        </div>

        <SourceLessonsPicker
          unitLessons={unitLessons}
          selectedIds={data.sourceLessonIds || []}
          onChange={(ids) => onChangeData({ ...data, sourceLessonIds: ids })}
        />
      </div>
    );
  }

  /* -------------------- LEGENDARY CHALLENGE -------------------- */
  if (activity.type === 'legendary_challenge') {
    const data = (activity.data as JourneyLegendaryChallengeActivityData) || {
      sourceLessonIds: [],
      passScorePercent: 80,
      maxAttempts: 3,
      shuffleQuestions: true,
    };
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">درجة الاجتياز المطلوبة %</label>
            <input
              type="number"
              min={10}
              max={100}
              value={data.passScorePercent ?? 80}
              onChange={(e) =>
                onChangeData({ ...data, passScorePercent: Number(e.target.value) || 80 })
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">عدد المحاولات المسموحة</label>
            <input
              type="number"
              min={1}
              max={20}
              value={data.maxAttempts ?? 3}
              onChange={(e) =>
                onChangeData({ ...data, maxAttempts: Number(e.target.value) || 3 })
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
            />
          </div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#071A3D] pt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={data.shuffleQuestions !== false}
              onChange={(e) => onChangeData({ ...data, shuffleQuestions: e.target.checked })}
            />
            خلط الأسئلة عشوائياً
          </label>
        </div>

        <SourceLessonsPicker
          unitLessons={unitLessons}
          selectedIds={data.sourceLessonIds || []}
          onChange={(ids) => onChangeData({ ...data, sourceLessonIds: ids })}
          label="الدروس المشمولة في التحدي النهائي للوحدة:"
        />
      </div>
    );
  }

  return null;
};
