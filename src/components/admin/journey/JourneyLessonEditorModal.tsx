import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, Plus, Save, Trash2, Trophy } from 'lucide-react';
import { Modal } from '../../common/Modal';
import {
  JourneyActivity,
  JourneyActivityType,
  JourneyLesson,
  JourneyPublishStatus,
} from '../../../types/journey';
import { JOURNEY_ACTIVITY_LABELS, JOURNEY_CHALLENGE_TYPES_ORDER } from '../../../features/journey/journeyStrings';
import { JourneyLessonPlayer } from '../../../features/journey/components/JourneyLessonPlayer';
import { JourneyActivityEditor } from './JourneyActivityEditor';

interface JourneyLessonEditorModalProps {
  isOpen: boolean;
  initialLesson: Partial<JourneyLesson> & { yearId: string; subjectId: string; partId: string };
  unitLessons?: JourneyLesson[];
  onClose: () => void;
  onSave: (
    payload: Partial<JourneyLesson> & {
      yearId: string;
      subjectId: string;
      partId: string;
      titleAr: string;
    }
  ) => Promise<void>;
}

function createEmptyActivity(type: JourneyActivityType, order: number): JourneyActivity {
  const id = `act-${Math.random().toString(36).slice(2, 9)}`;
  const title = JOURNEY_ACTIVITY_LABELS[type].ar;
  switch (type) {
    case 'reading':
      return { id, type, title, order, data: { blocks: [{ kind: 'paragraph', text: '' }] } };
    case 'flashcards':
      return {
        id,
        type,
        title,
        order,
        data: { cards: [{ id: `card-${id}`, front: '', back: '', hint: '' }] },
      };
    case 'matching':
      return {
        id,
        type,
        title,
        order,
        data: { pairs: [{ id: `pair-${id}`, term: '', definition: '' }] },
      };
    case 'diagram_label':
      return { id, type, title, order, data: { imageUrl: '', altText: '', pins: [] } };
    case 'ordering':
      return {
        id,
        type,
        title,
        order,
        data: {
          prompt: '',
          steps: [
            { id: `s1-${id}`, text: '' },
            { id: `s2-${id}`, text: '' },
          ],
          explanation: '',
        },
      };
    case 'true_false':
      return { id, type, title, order, data: { statement: '', correctAnswer: true, explanation: '' } };
    case 'quick_challenge':
      return {
        id,
        type,
        title,
        order,
        data: {
          passScorePercent: 70,
          items: [
            {
              id: `qc-${id}`,
              prompt: '',
              options: ['', '', '', ''],
              correctIndex: 0,
              explanation: '',
            },
          ],
        },
      };
    case 'medical_mcq':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          items: [
            {
              id: `mcq-${id}`,
              prompt: '',
              options: ['', '', '', ''],
              correctIndex: 0,
              explanation: '',
            },
          ],
        },
      };
    case 'fill_blank':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          items: [
            {
              id: `fb-${id}`,
              promptTemplate: '',
              blanks: [{ id: `blk-${id}`, acceptedAnswers: [''] }],
              inputMode: 'word_bank',
              wordBank: [],
              explanation: '',
            },
          ],
        },
      };
    case 'image_identification':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          items: [
            {
              id: `img-${id}`,
              imageUrl: '',
              prompt: '',
              options: ['', '', '', ''],
              correctIndex: 0,
              explanation: '',
            },
          ],
        },
      };
    case 'timed_challenge':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          totalSeconds: 90,
          perQuestionSeconds: 0,
          passScorePercent: 60,
          autoAdvance: false,
          sourceLessonIds: [],
          items: [],
        },
      };
    case 'clinical_case':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          patientInfo: { title: '', age: '', gender: 'male' },
          chiefComplaint: '',
          hpi: '',
          clinicalFindings: '',
          labResults: '',
          attachments: [],
          stages: [
            {
              id: `st-${id}`,
              title: 'المرحلة 1: التقييم الأولي',
              revealSection: 'hpi',
              question: {
                id: `ccq-${id}`,
                kind: 'mcq',
                prompt: '',
                options: ['', '', '', ''],
                correctIndex: 0,
                explanation: '',
              },
            },
          ],
        },
      };
    case 'mistakes_review':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          scope: 'part',
          maxItems: 10,
          emptyMessage: '',
        },
      };
    case 'unit_review':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          sourceLessonIds: [],
          shuffleQuestions: true,
          maxQuestions: 10,
          passScorePercent: 70,
        },
      };
    case 'legendary_challenge':
      return {
        id,
        type,
        title,
        order,
        status: 'published',
        data: {
          sourceLessonIds: [],
          passScorePercent: 80,
          maxAttempts: 3,
          shuffleQuestions: true,
        },
      };
  }
}

export const JourneyLessonEditorModal: React.FC<JourneyLessonEditorModalProps> = ({
  isOpen,
  initialLesson,
  unitLessons = [],
  onClose,
  onSave,
}) => {
  const [titleAr, setTitleAr] = useState(initialLesson.titleAr || '');
  const [titleEn, setTitleEn] = useState(initialLesson.titleEn || '');
  const [summary, setSummary] = useState(initialLesson.summary || '');
  const [xpReward, setXpReward] = useState(initialLesson.xpReward ?? 20);
  const [estimatedMinutes, setEstimatedMinutes] = useState(initialLesson.estimatedMinutes ?? 5);
  const [status, setStatus] = useState<JourneyPublishStatus>(initialLesson.status || 'draft');
  const [isFinalChallenge, setIsFinalChallenge] = useState(Boolean(initialLesson.isFinalChallenge));
  const [requirePreviousLesson, setRequirePreviousLesson] = useState(
    initialLesson.requirePreviousLesson !== false
  );
  const [referencesText, setReferencesText] = useState((initialLesson.references || []).join('\n'));
  const [activities, setActivities] = useState<JourneyActivity[]>(initialLesson.activities || []);
  const [expandedActId, setExpandedActId] = useState<string | null>(
    initialLesson.activities?.[0]?.id || null
  );
  const [newActType, setNewActType] = useState<JourneyActivityType>('medical_mcq');
  const [saving, setSaving] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const buildDraftLesson = (): JourneyLesson => ({
    id: initialLesson.id || 'preview-lesson',
    yearId: initialLesson.yearId,
    subjectId: initialLesson.subjectId,
    partId: initialLesson.partId,
    titleAr: titleAr.trim() || 'معاينة الدرس',
    titleEn: titleEn.trim(),
    summary: summary.trim(),
    order: initialLesson.order ?? 1,
    isFinalChallenge,
    status,
    xpReward: Math.max(0, Math.min(500, Math.round(xpReward || 0))),
    estimatedMinutes: Math.max(1, Math.min(180, Math.round(estimatedMinutes || 5))),
    requirePreviousLesson,
    activities: activities.map((a, i) => ({ ...a, order: i + 1 })),
    references: referencesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    createdAt: initialLesson.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const handleAddActivity = () => {
    const created = createEmptyActivity(newActType, activities.length + 1);
    setActivities((prev) => [...prev, created]);
    setExpandedActId(created.id);
  };

  const moveActivity = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= activities.length) return;
    const copy = [...activities];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setActivities(copy);
  };

  const handleSubmit = async () => {
    if (!titleAr.trim()) {
      setFormError('يرجى إدخال عنوان الدرس بالعربية.');
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      await onSave({
        ...initialLesson,
        titleAr: titleAr.trim(),
        titleEn: titleEn.trim(),
        summary: summary.trim(),
        xpReward: Math.max(0, Math.min(500, Math.round(xpReward || 0))),
        estimatedMinutes: Math.max(1, Math.min(180, Math.round(estimatedMinutes || 5))),
        status,
        isFinalChallenge,
        requirePreviousLesson,
        activities: activities.map((a, i) => ({ ...a, order: i + 1 })),
        references: referencesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'تعذر حفظ الدرس.');
    } finally {
      setSaving(false);
    }
  };

  if (previewing) {
    return (
      <div className="fixed inset-0 z-[999] overflow-y-auto bg-[#F6FAFB]">
        <JourneyLessonPlayer
          lesson={buildDraftLesson()}
          unitLessons={unitLessons}
          previewMode
          onExit={() => setPreviewing(false)}
          onCompleteLesson={async () => null}
        />
      </div>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialLesson.id ? 'تعديل الدرس التفاعلي' : 'إضافة درس تفاعلي جديد'}
      subtitle="يدعم جميع أنواع التحديات الطبية التفاعلية الـ 13 بالإضافة إلى القراءة التعليمية"
      maxWidth="max-w-4xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <button
            type="button"
            onClick={() => setPreviewing(true)}
            className="px-4 py-2.5 rounded-xl bg-[#BCEBFF]/55 hover:bg-[#BCEBFF] text-[#071A3D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            معاينة كطالب
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-xl bg-[#16958E] hover:bg-[#127b75] disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'جاري الحفظ...' : 'حفظ الدرس'}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5 text-right max-h-[68vh] overflow-y-auto pl-1" dir="rtl">
        {formError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
            {formError}
          </div>
        )}

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">عنوان الدرس (عربي) *</label>
            <input
              type="text"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: مقدمة في تشريح الطرف العلوي"
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">عنوان الدرس (إنجليزي)</label>
            <input
              type="text"
              dir="ltr"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g., Intro to Upper Limb"
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
            />
          </div>
        </div>

        <textarea
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="ملخص قصير يوضح هدف الدرس..."
          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
        />

        {/* Config Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">نقاط XP</label>
            <input
              type="number"
              min={0}
              max={500}
              value={xpReward}
              onChange={(e) => setXpReward(Number(e.target.value) || 0)}
              className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-[#071A3D]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">المدة (دقائق)</label>
            <input
              type="number"
              min={1}
              max={180}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value) || 5)}
              className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-[#071A3D]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">الحالة</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as JourneyPublishStatus)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
            >
              <option value="draft">مسودة (مخفي)</option>
              <option value="published">منشور للطلاب</option>
            </select>
          </div>
          <div className="flex flex-col justify-center gap-1.5">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071A3D] cursor-pointer">
              <input
                type="checkbox"
                checked={isFinalChallenge}
                onChange={(e) => setIsFinalChallenge(e.target.checked)}
              />
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              تحدٍ نهائي للوحدة
            </label>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#071A3D] cursor-pointer">
              <input
                type="checkbox"
                checked={requirePreviousLesson}
                onChange={(e) => setRequirePreviousLesson(e.target.checked)}
              />
              يتطلب إكمال الدرس السابق
            </label>
          </div>
        </div>

        {/* Activities Section */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-extrabold text-[#071A3D]">
              أنشطة الدرس ({activities.length})
            </h4>
            <div className="flex items-center gap-2">
              <select
                value={newActType}
                onChange={(e) => setNewActType(e.target.value as JourneyActivityType)}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
              >
                {JOURNEY_CHALLENGE_TYPES_ORDER.map((t) => (
                  <option key={t} value={t}>
                    {JOURNEY_ACTIVITY_LABELS[t].ar}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddActivity}
                className="px-3 py-1.5 rounded-xl bg-[#071A3D] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                إضافة نشاط
              </button>
            </div>
          </div>

          {activities.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500">
              اختر نوع النشاط من الأعلى واضغط «إضافة نشاط» لبناء محتوى الدرس.
            </div>
          ) : (
            activities.map((act, idx) => {
              const isOpenAct = expandedActId === act.id;
              return (
                <div
                  key={act.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="px-4 py-3 bg-slate-50 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedActId(isOpenAct ? null : act.id)}
                      className="text-right flex-1 min-w-0 cursor-pointer"
                    >
                      <span className="text-[10px] font-extrabold text-[#16958E] ml-2">
                        #{idx + 1} • {JOURNEY_ACTIVITY_LABELS[act.type]?.shortAr}
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-[#071A3D] truncate">
                        {act.title}
                      </span>
                      {act.status === 'draft' && (
                        <span className="mr-2 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                          مسودة
                        </span>
                      )}
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveActivity(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveActivity(idx, 1)}
                        disabled={idx === activities.length - 1}
                        className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivities((prev) => prev.filter((a) => a.id !== act.id))}
                        className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {isOpenAct && (
                    <div className="p-4 border-t border-slate-200">
                      <JourneyActivityEditor
                        activity={act}
                        unitLessons={unitLessons.filter((l) => l.id !== initialLesson.id)}
                        onChange={(updated) => {
                          const next = [...activities];
                          next[idx] = updated;
                          setActivities(next);
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* References */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            المراجع المعتمدة للدرس (مرجع واحد في كل سطر)
          </label>
          <textarea
            rows={2}
            value={referencesText}
            onChange={(e) => setReferencesText(e.target.value)}
            placeholder="مثال: Gray's Anatomy for Students, Ch. 7"
            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
          />
        </div>
      </div>
    </Modal>
  );
};
