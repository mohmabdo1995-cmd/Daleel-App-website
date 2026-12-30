import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Image as ImageIcon, MapPin, Plus, Trash2, Upload } from 'lucide-react';
import {
  JourneyActivity,
  JourneyDiagramLabelActivityData,
  JourneyDiagramPin,
  JourneyFlashcardsActivityData,
  JourneyLesson,
  JourneyMatchingActivityData,
  JourneyOrderingActivityData,
  JourneyPublishStatus,
  JourneyQuickChallengeActivityData,
  JourneyReadingActivityData,
  JourneyReadingBlock,
  JourneyTrueFalseActivityData,
} from '../../../types/journey';
import { processCoverImageFile } from '../../../services/imageProcessor';
import { JOURNEY_ACTIVITY_LABELS } from '../../../features/journey/journeyStrings';
import { AdvancedActivityEditors } from './AdvancedActivityEditors';

interface JourneyActivityEditorProps {
  activity: JourneyActivity;
  unitLessons?: JourneyLesson[];
  onChange: (updated: JourneyActivity) => void;
}

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export const JourneyActivityEditor: React.FC<JourneyActivityEditorProps> = ({
  activity,
  unitLessons = [],
  onChange,
}) => {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const diagramImgRef = useRef<HTMLDivElement | null>(null);

  const updateData = <T,>(nextData: T) => {
    onChange({ ...activity, data: nextData as JourneyActivity['data'] });
  };

  const handleUploadImage = async (file: File, onUrl: (url: string) => void) => {
    setUploadError(null);
    setUploading(true);
    try {
      const processed = await processCoverImageFile(file);
      onUrl(processed.dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'تعذر معالجة الصورة.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Shared Metadata */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">عنوان النشاط</label>
          <input
            type="text"
            value={activity.title}
            onChange={(e) => onChange({ ...activity, title: e.target.value })}
            placeholder={JOURNEY_ACTIVITY_LABELS[activity.type]?.ar}
            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D] focus:border-[#16958E] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            تعليمات مختصرة (اختياري)
          </label>
          <input
            type="text"
            value={activity.instructions || ''}
            onChange={(e) => onChange({ ...activity, instructions: e.target.value })}
            placeholder="مثال: اقرأ النقاط التالية بتركيز..."
            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D] focus:border-[#16958E] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">حالة النشاط</label>
          <select
            value={activity.status || 'published'}
            onChange={(e) =>
              onChange({ ...activity, status: e.target.value as JourneyPublishStatus })
            }
            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
          >
            <option value="published">منشور للطلاب</option>
            <option value="draft">مسودة (مخفي عن الطلاب)</option>
          </select>
        </div>
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
          {uploadError}
        </div>
      )}

      {/* ==================== 1. READING ==================== */}
      {activity.type === 'reading' && (() => {
        const data = (activity.data as JourneyReadingActivityData) || { blocks: [] };
        const blocks = Array.isArray(data.blocks) ? data.blocks : [];

        const setBlock = (idx: number, next: JourneyReadingBlock) => {
          const copy = [...blocks];
          copy[idx] = next;
          updateData<JourneyReadingActivityData>({ ...data, blocks: copy });
        };

        const addBlock = (kind: JourneyReadingBlock['kind']) => {
          const fresh: JourneyReadingBlock =
            kind === 'list'
              ? { kind, items: [''] }
              : kind === 'table'
              ? { kind, tableHeaders: ['العمود 1', 'العمود 2'], tableRows: [['', '']] }
              : kind === 'image'
              ? { kind, imageUrl: '', caption: '' }
              : { kind, text: '' };
          updateData<JourneyReadingActivityData>({ ...data, blocks: [...blocks, fresh] });
        };

        const removeBlock = (idx: number) => {
          updateData<JourneyReadingActivityData>({
            ...data,
            blocks: blocks.filter((_, i) => i !== idx),
          });
        };

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['heading', 'عنوان فرعي'],
                  ['paragraph', 'فقرة'],
                  ['callout', 'مربع إبراز'],
                  ['list', 'قائمة نقطية'],
                  ['table', 'جدول'],
                  ['image', 'صورة'],
                ] as Array<[JourneyReadingBlock['kind'], string]>
              ).map(([kind, label]) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => addBlock(kind)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#BCEBFF]/45 hover:bg-[#BCEBFF]/75 text-[#071A3D] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  {label}
                </button>
              ))}
            </div>

            {blocks.map((block, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>
                    كتلة #{idx + 1}: {block.kind}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBlock(idx)}
                    className="text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف
                  </button>
                </div>

                {(block.kind === 'heading' || block.kind === 'paragraph' || block.kind === 'callout') && (
                  <textarea
                    rows={block.kind === 'heading' ? 1 : 3}
                    value={block.text || ''}
                    onChange={(e) => setBlock(idx, { ...block, text: e.target.value })}
                    placeholder="اكتب المحتوى هنا..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D] focus:border-[#16958E] focus:outline-none"
                  />
                )}

                {block.kind === 'list' && (
                  <textarea
                    rows={3}
                    value={(block.items || []).join('\n')}
                    onChange={(e) => setBlock(idx, { ...block, items: e.target.value.split('\n') })}
                    placeholder="عنصر واحد في كل سطر..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D] focus:border-[#16958E] focus:outline-none"
                  />
                )}

                {block.kind === 'table' && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={(block.tableHeaders || []).join(' | ')}
                      onChange={(e) =>
                        setBlock(idx, {
                          ...block,
                          tableHeaders: e.target.value.split('|').map((s) => s.trim()),
                        })
                      }
                      placeholder="عناوين الأعمدة مفصولة بعلامة |"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                    />
                    <textarea
                      rows={3}
                      value={(block.tableRows || []).map((r) => r.join(' | ')).join('\n')}
                      onChange={(e) =>
                        setBlock(idx, {
                          ...block,
                          tableRows: e.target.value
                            .split('\n')
                            .filter((line) => line.trim())
                            .map((line) => line.split('|').map((s) => s.trim())),
                        })
                      }
                      placeholder="صف في كل سطر، الخلايا مفصولة بعلامة |"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                    />
                  </div>
                )}

                {block.kind === 'image' && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2 items-center">
                      <input
                        type="url"
                        value={block.imageUrl || ''}
                        onChange={(e) => setBlock(idx, { ...block, imageUrl: e.target.value })}
                        placeholder="رابط صورة https:// أو ارفع ملفاً"
                        className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                      />
                      <label className="px-3 py-2 rounded-xl bg-[#071A3D] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        {uploading ? 'جاري الضغط...' : 'رفع صورة'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleUploadImage(f, (url) =>
                                setBlock(idx, { ...block, imageUrl: url })
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={block.caption || ''}
                      onChange={(e) => setBlock(idx, { ...block, caption: e.target.value })}
                      placeholder="تعليق توضيحي أسفل الصورة (اختياري)"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      })()}

      {/* ==================== 2. FLASHCARDS ==================== */}
      {activity.type === 'flashcards' && (() => {
        const data = (activity.data as JourneyFlashcardsActivityData) || { cards: [] };
        const cards = Array.isArray(data.cards) ? data.cards : [];
        return (
          <div className="space-y-3">
            {cards.map((card, idx) => (
              <div key={card.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>بطاقة #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData<JourneyFlashcardsActivityData>({
                        cards: cards.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-rose-600 hover:underline cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
                <input
                  type="text"
                  value={card.front}
                  onChange={(e) => {
                    const next = [...cards];
                    next[idx] = { ...card, front: e.target.value };
                    updateData<JourneyFlashcardsActivityData>({ cards: next });
                  }}
                  placeholder="الوجه الأمامي (المصطلح أو السؤال)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
                />
                <textarea
                  rows={2}
                  value={card.back}
                  onChange={(e) => {
                    const next = [...cards];
                    next[idx] = { ...card, back: e.target.value };
                    updateData<JourneyFlashcardsActivityData>({ cards: next });
                  }}
                  placeholder="الوجه الخلفي (الإجابة أو الشرح)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
                />
                <input
                  type="text"
                  value={card.hint || ''}
                  onChange={(e) => {
                    const next = [...cards];
                    next[idx] = { ...card, hint: e.target.value };
                    updateData<JourneyFlashcardsActivityData>({ cards: next });
                  }}
                  placeholder="تلميح اختياري"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    value={card.frontImageUrl || ''}
                    onChange={(e) => {
                      const next = [...cards];
                      next[idx] = { ...card, frontImageUrl: e.target.value };
                      updateData<JourneyFlashcardsActivityData>({ cards: next });
                    }}
                    placeholder="صورة الوجه الأمامي (اختياري) https://..."
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                  />
                  <input
                    type="url"
                    dir="ltr"
                    value={card.backImageUrl || ''}
                    onChange={(e) => {
                      const next = [...cards];
                      next[idx] = { ...card, backImageUrl: e.target.value };
                      updateData<JourneyFlashcardsActivityData>({ cards: next });
                    }}
                    placeholder="صورة الوجه الخلفي (اختياري) https://..."
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData<JourneyFlashcardsActivityData>({
                  cards: [...cards, { id: uid('card'), front: '', back: '', hint: '' }],
                })
              }
              className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              إضافة بطاقة
            </button>
          </div>
        );
      })()}

      {/* ==================== 3. MATCHING ==================== */}
      {activity.type === 'matching' && (() => {
        const data = (activity.data as JourneyMatchingActivityData) || { pairs: [] };
        const pairs = Array.isArray(data.pairs) ? data.pairs : [];
        return (
          <div className="space-y-3">
            {pairs.map((pair, idx) => (
              <div
                key={pair.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  value={pair.term}
                  onChange={(e) => {
                    const next = [...pairs];
                    next[idx] = { ...pair, term: e.target.value };
                    updateData<JourneyMatchingActivityData>({ pairs: next });
                  }}
                  placeholder="المصطلح"
                  className="sm:col-span-5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
                />
                <input
                  type="text"
                  value={pair.definition}
                  onChange={(e) => {
                    const next = [...pairs];
                    next[idx] = { ...pair, definition: e.target.value };
                    updateData<JourneyMatchingActivityData>({ pairs: next });
                  }}
                  placeholder="التعريف المطابق"
                  className="sm:col-span-6 px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateData<JourneyMatchingActivityData>({
                      pairs: pairs.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 text-rose-600 flex items-center justify-center p-1 cursor-pointer"
                  aria-label="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData<JourneyMatchingActivityData>({
                  pairs: [...pairs, { id: uid('pair'), term: '', definition: '' }],
                })
              }
              className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              إضافة زوج مطابقة
            </button>
          </div>
        );
      })()}

      {/* ==================== 4. DIAGRAM LABEL ==================== */}
      {activity.type === 'diagram_label' && (() => {
        const data = (activity.data as JourneyDiagramLabelActivityData) || {
          imageUrl: '',
          altText: '',
          pins: [],
        };
        const pins = Array.isArray(data.pins) ? data.pins : [];

        const handlePlacePin = (e: React.MouseEvent<HTMLDivElement>) => {
          if (!diagramImgRef.current || !data.imageUrl) return;
          const rect = diagramImgRef.current.getBoundingClientRect();
          const xPercent = Math.max(2, Math.min(98, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
          const yPercent = Math.max(2, Math.min(98, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
          const newPin: JourneyDiagramPin = {
            id: uid('pin'),
            xPercent,
            yPercent,
            label: `نقطة ${pins.length + 1}`,
            explanation: '',
          };
          updateData<JourneyDiagramLabelActivityData>({ ...data, pins: [...pins, newPin] });
        };

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 items-center">
              <input
                type="url"
                value={data.imageUrl || ''}
                onChange={(e) =>
                  updateData<JourneyDiagramLabelActivityData>({ ...data, imageUrl: e.target.value })
                }
                placeholder="رابط صورة الرسم https:// أو ارفع ملفاً"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
              />
              <label className="px-3 py-2 rounded-xl bg-[#071A3D] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                <ImageIcon className="w-3.5 h-3.5" />
                {uploading ? 'جاري الضغط...' : 'رفع صورة'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      void handleUploadImage(f, (url) =>
                        updateData<JourneyDiagramLabelActivityData>({ ...data, imageUrl: url })
                      );
                    }
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={data.mode || 'explore'}
                onChange={(e) =>
                  updateData<JourneyDiagramLabelActivityData>({
                    ...data,
                    mode: e.target.value as 'explore' | 'quiz',
                  })
                }
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
              >
                <option value="explore">الوضع الافتراضي: استكشاف الأجزاء</option>
                <option value="quiz">الوضع الافتراضي: اختبار تحديد النقاط</option>
              </select>
              <input
                type="text"
                value={data.caption || ''}
                onChange={(e) =>
                  updateData<JourneyDiagramLabelActivityData>({ ...data, caption: e.target.value })
                }
                placeholder="تعليق/وصف أسفل الصورة (اختياري)"
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
              />
            </div>

            {data.imageUrl && (
              <div>
                <p className="text-[11px] font-bold text-[#16958E] mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  اضغط على أي مكان فوق الصورة لإضافة نقطة مرقّمة جديدة
                </p>
                <div
                  ref={diagramImgRef}
                  onClick={handlePlacePin}
                  className="relative rounded-2xl overflow-hidden border-2 border-[#16958E]/40 cursor-crosshair bg-slate-50"
                >
                  <img
                    src={data.imageUrl}
                    alt={data.altText || 'رسم تعليمي'}
                    className="w-full max-h-[340px] object-contain block mx-auto pointer-events-none"
                  />
                  {pins.map((pin, idx) => (
                    <span
                      key={pin.id}
                      style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#071A3D] text-white text-xs font-extrabold flex items-center justify-center border-2 border-white shadow"
                    >
                      {idx + 1}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {pins.map((pin, idx) => (
              <div key={pin.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>
                    نقطة #{idx + 1} ({pin.xPercent}%, {pin.yPercent}%)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData<JourneyDiagramLabelActivityData>({
                        ...data,
                        pins: pins.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-rose-600 hover:underline cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
                <input
                  type="text"
                  value={pin.label}
                  onChange={(e) => {
                    const next = [...pins];
                    next[idx] = { ...pin, label: e.target.value };
                    updateData<JourneyDiagramLabelActivityData>({ ...data, pins: next });
                  }}
                  placeholder="اسم الجزء"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
                />
                <input
                  type="text"
                  value={pin.explanation || ''}
                  onChange={(e) => {
                    const next = [...pins];
                    next[idx] = { ...pin, explanation: e.target.value };
                    updateData<JourneyDiagramLabelActivityData>({ ...data, pins: next });
                  }}
                  placeholder="شرح مختصر يظهر للطالب"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                />
              </div>
            ))}
          </div>
        );
      })()}

      {/* ==================== 5. ORDERING ==================== */}
      {activity.type === 'ordering' && (() => {
        const data = (activity.data as JourneyOrderingActivityData) || {
          prompt: '',
          steps: [],
          explanation: '',
        };
        const steps = Array.isArray(data.steps) ? data.steps : [];

        const moveStep = (idx: number, dir: -1 | 1) => {
          const target = idx + dir;
          if (target < 0 || target >= steps.length) return;
          const copy = [...steps];
          [copy[idx], copy[target]] = [copy[target], copy[idx]];
          updateData<JourneyOrderingActivityData>({ ...data, steps: copy });
        };

        return (
          <div className="space-y-3">
            <input
              type="text"
              value={data.prompt || ''}
              onChange={(e) =>
                updateData<JourneyOrderingActivityData>({ ...data, prompt: e.target.value })
              }
              placeholder="صيغة الطلب (مثال: رتّب المراحل التالية من البداية للنهاية)"
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
            />
            <p className="text-[11px] font-bold text-slate-500">
              أدخل الخطوات بالترتيب الصحيح هنا؛ سيقوم النظام بخلطها تلقائياً للطالب.
            </p>
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#071A3D] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={step.text}
                  onChange={(e) => {
                    const next = [...steps];
                    next[idx] = { ...step, text: e.target.value };
                    updateData<JourneyOrderingActivityData>({ ...data, steps: next });
                  }}
                  placeholder={`الخطوة ${idx + 1}`}
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
                />
                <button
                  type="button"
                  onClick={() => moveStep(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg bg-slate-100 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveStep(idx, 1)}
                  disabled={idx === steps.length - 1}
                  className="p-1.5 rounded-lg bg-slate-100 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateData<JourneyOrderingActivityData>({
                      ...data,
                      steps: steps.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData<JourneyOrderingActivityData>({
                  ...data,
                  steps: [...steps, { id: uid('step'), text: '' }],
                })
              }
              className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              إضافة خطوة
            </button>
            <textarea
              rows={2}
              value={data.explanation || ''}
              onChange={(e) =>
                updateData<JourneyOrderingActivityData>({ ...data, explanation: e.target.value })
              }
              placeholder="تفسير يظهر عند الإجابة الصحيحة (اختياري)"
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
            />
          </div>
        );
      })()}

      {/* ==================== 6. TRUE / FALSE ==================== */}
      {activity.type === 'true_false' && (() => {
        const data = (activity.data as JourneyTrueFalseActivityData) || {
          statement: '',
          correctAnswer: true,
          explanation: '',
        };
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  نمط عرض التحدي (اختياري)
                </label>
                <select
                  value={data.challengeStyle || 'statement'}
                  onChange={(e) =>
                    updateData<JourneyTrueFalseActivityData>({
                      ...data,
                      challengeStyle: e.target.value as JourneyTrueFalseActivityData['challengeStyle'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
                >
                  <option value="statement">عبارة علمية</option>
                  <option value="spot_error">اكتشف الخطأ العلمي</option>
                  <option value="clinical">حالة سريرية</option>
                  <option value="diagram">تحدٍ بصري (مع رسم/صورة)</option>
                  <option value="concept">تحقق من مفهوم</option>
                  <option value="final">تحدٍ نهائي شامل</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  مصطلح إنجليزي مرافق (اختياري)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={data.medicalTermEn || ''}
                  onChange={(e) =>
                    updateData<JourneyTrueFalseActivityData>({
                      ...data,
                      medicalTermEn: e.target.value,
                    })
                  }
                  placeholder="e.g., Brachial Plexus"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                />
              </div>
            </div>

            <input
              type="text"
              value={data.context || ''}
              onChange={(e) =>
                updateData<JourneyTrueFalseActivityData>({ ...data, context: e.target.value })
              }
              placeholder="سياق مختصر أو حالة سريرية تمهيدية (اختياري)..."
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
            />

            <textarea
              rows={2}
              value={data.statement}
              onChange={(e) =>
                updateData<JourneyTrueFalseActivityData>({ ...data, statement: e.target.value })
              }
              placeholder="اكتب العبارة العلمية التي سيقيّمها الطالب (صحيحة / خطأ)..."
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
            />

            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-600">الإجابة الصحيحة:</label>
              <button
                type="button"
                onClick={() => updateData<JourneyTrueFalseActivityData>({ ...data, correctAnswer: true })}
                className={`px-4 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  data.correctAnswer
                    ? 'bg-[#58CC02] text-white border-[#46A302]'
                    : 'bg-white text-slate-600 border-slate-300'
                }`}
              >
                صحيحة
              </button>
              <button
                type="button"
                onClick={() => updateData<JourneyTrueFalseActivityData>({ ...data, correctAnswer: false })}
                className={`px-4 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  !data.correctAnswer
                    ? 'bg-[#FF4B4B] text-white border-[#EA2B2B]'
                    : 'bg-white text-slate-600 border-slate-300'
                }`}
              >
                خطأ
              </button>
            </div>

            <textarea
              rows={2}
              value={data.explanation}
              onChange={(e) =>
                updateData<JourneyTrueFalseActivityData>({ ...data, explanation: e.target.value })
              }
              placeholder="التفسير العلمي الذي يظهر للطالب بعد التحقق..."
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
            />

            {/* Optional Medical Image / Diagram for diagram-style challenges */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-[11px] font-bold text-slate-600">
                رسم أو صورة طبية مرافقة (اختياري)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="url"
                  dir="ltr"
                  value={data.imageUrl || ''}
                  onChange={(e) =>
                    updateData<JourneyTrueFalseActivityData>({
                      ...data,
                      imageUrl: e.target.value,
                    })
                  }
                  placeholder="https://... رابط صورة أو رسم توضيحي"
                  className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                />
                <label className="px-3 py-2 rounded-xl bg-[#071A3D] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? 'جاري الضغط...' : 'رفع صورة'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void handleUploadImage(f, (url) =>
                          updateData<JourneyTrueFalseActivityData>({ ...data, imageUrl: url })
                        );
                      }
                    }}
                  />
                </label>
              </div>
              {data.imageUrl && (
                <input
                  type="text"
                  value={data.imageCaption || ''}
                  onChange={(e) =>
                    updateData<JourneyTrueFalseActivityData>({
                      ...data,
                      imageCaption: e.target.value,
                    })
                  }
                  placeholder="وصف مختصر للصورة (اختياري)"
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                />
              )}
            </div>
          </div>
        );
      })()}

      {/* ==================== 7. QUICK CHALLENGE ==================== */}
      {activity.type === 'quick_challenge' && (() => {
        const data = (activity.data as JourneyQuickChallengeActivityData) || {
          passScorePercent: 70,
          items: [],
        };
        const items = Array.isArray(data.items) ? data.items : [];
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-600">نسبة الاجتياز المطلوبة (%):</label>
              <input
                type="number"
                min={0}
                max={100}
                value={data.passScorePercent ?? 70}
                onChange={(e) =>
                  updateData<JourneyQuickChallengeActivityData>({
                    ...data,
                    passScorePercent: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-20 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
              />
            </div>

            {items.map((item, idx) => (
              <div key={item.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>سؤال تحدٍ سريع #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData<JourneyQuickChallengeActivityData>({
                        ...data,
                        items: items.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-rose-600 hover:underline cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
                <input
                  type="text"
                  value={item.prompt}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, prompt: e.target.value };
                    updateData<JourneyQuickChallengeActivityData>({ ...data, items: next });
                  }}
                  placeholder="نص التحدي القصير"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#071A3D]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name={`qc-${item.id}`}
                        checked={item.correctIndex === oIdx}
                        onChange={() => {
                          const next = [...items];
                          next[idx] = { ...item, correctIndex: oIdx };
                          updateData<JourneyQuickChallengeActivityData>({ ...data, items: next });
                        }}
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const opts = [...item.options] as [string, string, string, string];
                          opts[oIdx] = e.target.value;
                          const next = [...items];
                          next[idx] = { ...item, options: opts };
                          updateData<JourneyQuickChallengeActivityData>({ ...data, items: next });
                        }}
                        placeholder={`خيار ${oIdx + 1}`}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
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
                    updateData<JourneyQuickChallengeActivityData>({ ...data, items: next });
                  }}
                  placeholder="التفسير الفوري بعد الإجابة"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-[#071A3D]"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                updateData<JourneyQuickChallengeActivityData>({
                  ...data,
                  items: [
                    ...items,
                    {
                      id: uid('qc'),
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
              إضافة فقرة تحدٍ سريع
            </button>
          </div>
        );
      })()}

      {/* ==================== 8–15. NEW 8 INTERACTIVE CHALLENGE EDITORS ==================== */}
      <AdvancedActivityEditors
        activity={activity}
        unitLessons={unitLessons}
        uploading={uploading}
        onUploadImage={handleUploadImage}
        onChangeData={(nextData) => updateData(nextData)}
      />
    </div>
  );
};
