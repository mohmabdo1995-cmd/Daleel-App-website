import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Layers,
  MapPin,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  JourneyActivity,
  JourneyClinicalCaseActivityData,
  JourneyDiagramLabelActivityData,
  JourneyFillBlankActivityData,
  JourneyFlashcardsActivityData,
  JourneyImageIdActivityData,
  JourneyLegendaryChallengeActivityData,
  JourneyMatchingActivityData,
  JourneyMedicalMcqActivityData,
  JourneyMistakesReviewActivityData,
  JourneyOrderingActivityData,
  JourneyQuickChallengeActivityData,
  JourneyReadingActivityData,
  JourneyTimedChallengeActivityData,
  JourneyTrueFalseActivityData,
  JourneyUnitReviewActivityData,
} from '../../../types/journey';
import { checkOrderingSubmission, shuffleDeterministic } from '../journeyEngine';
import {
  ActivityRuntimeContext,
  ClinicalCaseActivity,
  FillBlankActivity,
  ImageIdentificationActivity,
  LegendaryChallengeActivity,
  MedicalMcqActivity,
  MistakesReviewActivity,
  ResilientMedicalImage,
  TimedChallengeActivity,
  UnitReviewActivity,
} from './activities/AdvancedJourneyActivities';

interface JourneyActivityRendererProps {
  activity: JourneyActivity;
  alreadyCompleted: boolean;
  onComplete: (scorePercent?: number) => void;
  context?: ActivityRuntimeContext;
}

/* ==================== 1. READING ==================== */
const ReadingActivity: React.FC<{
  data: JourneyReadingActivityData;
  alreadyCompleted: boolean;
  onComplete: () => void;
}> = ({ data, alreadyCompleted, onComplete }) => {
  const blocks = Array.isArray(data?.blocks) ? data.blocks : [];
  const refs = Array.isArray(data?.references) ? data.references : [];

  return (
    <div className="space-y-4">
      {blocks.length === 0 ? (
        <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لا توجد فقرات مضافة في نشاط القراءة هذا بعد.
        </div>
      ) : (
        blocks.map((block, idx) => {
          if (block.kind === 'heading') {
            return (
              <h3
                key={idx}
                className="text-lg sm:text-xl font-extrabold text-[#071A3D] pt-2 border-b border-slate-100 pb-2"
              >
                {block.text}
              </h3>
            );
          }
          if (block.kind === 'callout') {
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#BCEBFF]/30 border-r-4 border-[#16958E] text-[#071A3D] text-sm leading-relaxed"
              >
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-[#16958E] shrink-0 mt-1" />
                  <p className="font-semibold whitespace-pre-line">{block.text}</p>
                </div>
              </div>
            );
          }
          if (block.kind === 'list') {
            const items = Array.isArray(block.items) ? block.items : [];
            return (
              <ul key={idx} className="space-y-2 pr-1">
                {items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[#16958E] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );
          }
          if (block.kind === 'table') {
            const headers = Array.isArray(block.tableHeaders) ? block.tableHeaders : [];
            const rows = Array.isArray(block.tableRows) ? block.tableRows : [];
            return (
              <div key={idx} className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-sm text-right border-collapse">
                  {headers.length > 0 && (
                    <thead className="bg-[#071A3D] text-white">
                      <tr>
                        {headers.map((h, i) => (
                          <th key={i} className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#F6FAFB]">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3.5 py-2.5 text-slate-700">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          if (block.kind === 'image' && block.imageUrl) {
            return (
              <figure
                key={idx}
                className="rounded-2xl overflow-hidden border border-slate-200 bg-white"
              >
                <img
                  src={block.imageUrl}
                  alt={block.caption || 'صورة تعليمية'}
                  className="w-full max-h-[420px] object-contain bg-slate-50"
                />
                {block.caption && (
                  <figcaption className="px-4 py-2.5 text-xs text-slate-600 bg-slate-50 border-t border-slate-100 text-center">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          }
          return (
            <p key={idx} className="text-sm sm:text-[15px] text-slate-700 leading-8 whitespace-pre-line">
              {block.text}
            </p>
          );
        })
      )}

      {refs.length > 0 && (
        <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <p className="text-xs font-extrabold text-[#071A3D] flex items-center gap-1.5 mb-2">
            <BookOpen className="w-3.5 h-3.5 text-[#16958E]" />
            المراجع المعتمدة
          </p>
          <ul className="space-y-1">
            {refs.map((ref, idx) => (
              <li key={idx} className="text-xs text-slate-600 flex items-center gap-1.5">
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="break-all">{ref}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={onComplete}
        className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] flex items-center justify-center gap-2 cursor-pointer"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>{alreadyCompleted ? 'تمت قراءة هذا الجزء' : 'فهمت المحتوى — إكمال النشاط'}</span>
      </button>
    </div>
  );
};

/* ==================== 2. FLASHCARDS ==================== */
const FlashcardsActivity: React.FC<{
  data: JourneyFlashcardsActivityData;
  alreadyCompleted: boolean;
  onComplete: () => void;
}> = ({ data, alreadyCompleted, onComplete }) => {
  const cards = Array.isArray(data?.cards) ? data.cards : [];
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [seenIds, setSeenIds] = useState<string[]>(alreadyCompleted ? cards.map((c) => c.id) : []);

  const current = cards[index];
  if (!current) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لا توجد بطاقات استذكار في هذا النشاط بعد.
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const markSeen = (id: string) => {
    setSeenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleFlip = () => {
    const next = !flipped;
    setFlipped(next);
    if (next) markSeen(current.id);
  };

  const goTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(cards.length - 1, nextIdx));
    setIndex(clamped);
    setFlipped(false);
    setShowHint(false);
  };

  const allSeen = seenIds.length >= cards.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>
          بطاقة {index + 1} من {cards.length}
        </span>
        <span className="text-[#16958E]">
          تمت مراجعة {seenIds.length}/{cards.length}
        </span>
      </div>

      {/* Flip Card */}
      <button
        type="button"
        onClick={handleFlip}
        className={`w-full min-h-[220px] p-6 sm:p-8 rounded-3xl border-2 text-center flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
          flipped
            ? 'bg-[#BCEBFF]/30 border-[#16958E] text-[#071A3D]'
            : 'bg-white border-slate-200 hover:border-[#16958E]/60 text-[#071A3D] shadow-[0_6px_0_#e2e8f0]'
        }`}
      >
        <span
          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
            flipped ? 'bg-[#16958E] text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          {flipped ? 'الإجابة / الشرح' : 'المصطلح / السؤال (اضغط لقلب البطاقة)'}
        </span>

        {!flipped && current.frontImageUrl && (
          <img
            src={current.frontImageUrl}
            alt="صورة وجه البطاقة"
            referrerPolicy="no-referrer"
            className="max-h-40 w-auto object-contain rounded-xl border border-slate-200 bg-white p-1"
          />
        )}
        {flipped && current.backImageUrl && (
          <img
            src={current.backImageUrl}
            alt="صورة ظهر البطاقة"
            referrerPolicy="no-referrer"
            className="max-h-40 w-auto object-contain rounded-xl border border-slate-200 bg-white p-1"
          />
        )}

        <p className="text-lg sm:text-xl font-extrabold leading-relaxed whitespace-pre-line">
          {flipped ? current.back : current.front}
        </p>
      </button>

      {cards.length > 1 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setFlipped(false);
              setShowHint(false);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#16958E] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            إعادة مراجعة البطاقات من البداية
          </button>
        </div>
      )}

      {current.hint && !flipped && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16958E] hover:underline cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHint ? 'إخفاء التلميح' : 'عرض تلميح'}</span>
          </button>
          {showHint && (
            <p className="mt-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              {current.hint}
            </p>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#071A3D] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
          السابقة
        </button>

        <div className="flex items-center gap-1.5">
          {cards.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`بطاقة ${i + 1}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                i === index
                  ? 'w-6 bg-[#071A3D]'
                  : seenIds.includes(c.id)
                  ? 'w-2.5 bg-[#16958E]'
                  : 'w-2.5 bg-slate-200'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={index === cards.length - 1}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#071A3D] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
        >
          التالية
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={onComplete}
        disabled={!allSeen && !alreadyCompleted}
        className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] flex items-center justify-center gap-2 cursor-pointer"
      >
        <Layers className="w-4 h-4" />
        <span>
          {allSeen || alreadyCompleted
            ? 'إتمام بطاقات الاستذكار'
            : 'اقلب جميع البطاقات لإتمام هذا النشاط'}
        </span>
      </button>
    </div>
  );
};

/* ==================== 3. MATCHING ==================== */
const MatchingActivity: React.FC<{
  data: JourneyMatchingActivityData;
  alreadyCompleted: boolean;
  onComplete: (scorePercent?: number) => void;
}> = ({ data, alreadyCompleted, onComplete }) => {
  const pairs = useMemo(() => (Array.isArray(data?.pairs) ? data.pairs : []), [data]);
  const [shuffledDefs, setShuffledDefs] = useState(() =>
    shuffleDeterministic(pairs.map((p) => ({ id: p.id, text: p.definition })))
  );
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>(
    alreadyCompleted ? pairs.map((p) => p.id) : []
  );
  const [wrongDefId, setWrongDefId] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    setShuffledDefs(shuffleDeterministic(pairs.map((p) => ({ id: p.id, text: p.definition }))));
    setSelectedTermId(null);
    setWrongDefId(null);
    setMatchedIds(alreadyCompleted ? pairs.map((p) => p.id) : []);
    setMistakes(0);
  }, [pairs, alreadyCompleted]);

  const handlePickDef = (defId: string) => {
    if (!selectedTermId || matchedIds.includes(defId)) return;
    if (selectedTermId === defId) {
      setMatchedIds((prev) => (prev.includes(defId) ? prev : [...prev, defId]));
      setSelectedTermId(null);
      setWrongDefId(null);
    } else {
      setWrongDefId(defId);
      setMistakes((m) => m + 1);
      window.setTimeout(() => setWrongDefId(null), 550);
    }
  };

  const allMatched = pairs.length > 0 && matchedIds.length >= pairs.length;
  const score =
    pairs.length > 0 ? Math.max(40, Math.round((pairs.length / (pairs.length + mistakes)) * 100)) : 100;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>اختر مصطلحاً ثم اختر التعريف المطابق له</span>
        <span className="text-[#16958E]">
          {matchedIds.length}/{pairs.length} متطابق
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Terms */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-extrabold text-[#071A3D] px-1">المصطلحات</p>
          {pairs.map((p) => {
            const matched = matchedIds.includes(p.id);
            const selected = selectedTermId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched}
                onClick={() => setSelectedTermId(p.id)}
                className={`w-full p-3.5 rounded-2xl border-2 text-right text-sm font-bold transition-all cursor-pointer ${
                  matched
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : selected
                    ? 'bg-[#071A3D] border-[#071A3D] text-white shadow-sm'
                    : 'bg-white border-slate-200 hover:border-[#16958E] text-[#071A3D]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span>{p.term}</span>
                  {matched && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Definitions */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-extrabold text-[#071A3D] px-1">التعريفات</p>
          {shuffledDefs.map((d) => {
            const matched = matchedIds.includes(d.id);
            const wrong = wrongDefId === d.id;
            return (
              <button
                key={d.id}
                type="button"
                disabled={matched || !selectedTermId}
                onClick={() => handlePickDef(d.id)}
                className={`w-full p-3.5 rounded-2xl border-2 text-right text-sm transition-all cursor-pointer ${
                  matched
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                    : wrong
                    ? 'bg-rose-50 border-rose-400 text-rose-800 font-bold'
                    : selectedTermId
                    ? 'bg-white border-[#BCEBFF] hover:border-[#16958E] text-[#071A3D]'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span>{d.text}</span>
                  {matched && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  {wrong && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={!allMatched && !alreadyCompleted}
          onClick={() => onComplete(score)}
          className="flex-1 py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {allMatched || alreadyCompleted
            ? `أحسنت! إتمام النشاط (الدقة ${score}%)`
            : 'طابق جميع العناصر لإتمام النشاط'}
        </button>
        {data.allowRetry !== false && (matchedIds.length > 0 || mistakes > 0) && (
          <button
            type="button"
            onClick={() => {
              setShuffledDefs(shuffleDeterministic(pairs.map((p) => ({ id: p.id, text: p.definition }))));
              setMatchedIds([]);
              setSelectedTermId(null);
              setWrongDefId(null);
              setMistakes(0);
            }}
            className="px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-xs font-extrabold text-[#071A3D] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            إعادة
          </button>
        )}
      </div>
    </div>
  );
};

/* ==================== 4. DIAGRAM LABEL (EXPLORE + QUIZ MODES) ==================== */
const DiagramLabelActivity: React.FC<{
  data: JourneyDiagramLabelActivityData;
  alreadyCompleted: boolean;
  onComplete: (scorePercent?: number) => void;
}> = ({ data, alreadyCompleted, onComplete }) => {
  const pins = useMemo(() => (Array.isArray(data?.pins) ? data.pins : []), [data]);
  const [viewMode, setViewMode] = useState<'explore' | 'quiz'>(
    data?.mode === 'quiz' ? 'quiz' : 'explore'
  );
  const [activePinId, setActivePinId] = useState<string | null>(pins[0]?.id || null);
  const [revealedIds, setRevealedIds] = useState<string[]>(
    alreadyCompleted ? pins.map((p) => p.id) : []
  );
  // Quiz mode state
  const quizOrder = useMemo(() => shuffleDeterministic(pins), [pins]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrectIds, setQuizCorrectIds] = useState<string[]>([]);
  const [quizWrongPinId, setQuizWrongPinId] = useState<string | null>(null);
  const [quizMistakes, setQuizMistakes] = useState(0);

  const activePin = pins.find((p) => p.id === activePinId) || null;
  const targetPin = quizOrder[quizIndex] || null;
  const allRevealed = pins.length === 0 || revealedIds.length >= pins.length;
  const allQuizzed = pins.length === 0 || quizCorrectIds.length >= pins.length;
  const quizScore =
    pins.length > 0 ? Math.max(40, Math.round((pins.length / (pins.length + quizMistakes)) * 100)) : 100;

  const handleSelectPin = (pinId: string) => {
    if (viewMode === 'quiz') {
      if (!targetPin || quizCorrectIds.includes(targetPin.id)) return;
      if (pinId === targetPin.id) {
        setQuizCorrectIds((prev) => (prev.includes(pinId) ? prev : [...prev, pinId]));
        setActivePinId(pinId);
        setQuizWrongPinId(null);
        if (quizIndex < quizOrder.length - 1) {
          window.setTimeout(() => setQuizIndex((i) => i + 1), 650);
        }
      } else {
        setQuizWrongPinId(pinId);
        setQuizMistakes((m) => m + 1);
        window.setTimeout(() => setQuizWrongPinId(null), 550);
      }
      return;
    }

    setActivePinId(pinId);
    setRevealedIds((prev) => (prev.includes(pinId) ? prev : [...prev, pinId]));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-[#F6FAFB] border border-slate-200 p-1 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setViewMode('explore')}
            className={`px-3 py-1 rounded-lg cursor-pointer ${
              viewMode === 'explore' ? 'bg-[#071A3D] text-white' : 'text-slate-600'
            }`}
          >
            استكشاف الأجزاء
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('quiz');
              setQuizIndex(0);
              setQuizCorrectIds([]);
              setQuizWrongPinId(null);
              setQuizMistakes(0);
            }}
            className={`px-3 py-1 rounded-lg cursor-pointer ${
              viewMode === 'quiz' ? 'bg-[#16958E] text-white' : 'text-slate-600'
            }`}
          >
            اختبر نفسك
          </button>
        </div>
        <span className="text-xs font-extrabold text-[#16958E]">
          {viewMode === 'quiz'
            ? `${quizCorrectIds.length}/${pins.length} صحيح`
            : `${revealedIds.length}/${pins.length} مستكشف`}
        </span>
      </div>

      {viewMode === 'quiz' && targetPin && !allQuizzed && (
        <div className="p-3.5 rounded-2xl bg-[#BCEBFF]/30 border border-[#16958E]/40 text-center">
          <p className="text-[11px] font-bold text-[#16958E]">اضغط على النقطة الصحيحة للجزء التالي:</p>
          <p className="text-base font-extrabold text-[#071A3D] mt-0.5">{targetPin.label}</p>
        </div>
      )}

      {data.imageUrl ? (
        <div className="space-y-1.5">
          <div className="relative rounded-3xl overflow-hidden border-2 border-slate-200 bg-slate-50 select-none">
            <img
              src={data.imageUrl}
              alt={data.altText || 'رسم تعليمي تفاعلي'}
              referrerPolicy="no-referrer"
              className="w-full max-h-[460px] object-contain block mx-auto"
            />
            {pins.map((pin, idx) => {
              const revealed = revealedIds.includes(pin.id);
              const active = activePinId === pin.id;
              const quizHit = viewMode === 'quiz' && quizCorrectIds.includes(pin.id);
              const quizMiss = viewMode === 'quiz' && quizWrongPinId === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => handleSelectPin(pin.id)}
                  style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-extrabold text-xs flex items-center justify-center border-2 transition-all cursor-pointer shadow-md ${
                    quizHit
                      ? 'bg-emerald-500 text-white border-white'
                      : quizMiss
                      ? 'bg-rose-500 text-white border-white scale-110'
                      : active && viewMode === 'explore'
                      ? 'bg-[#071A3D] text-white border-white scale-110 ring-4 ring-[#BCEBFF]'
                      : revealed && viewMode === 'explore'
                      ? 'bg-[#16958E] text-white border-white'
                      : 'bg-white text-[#071A3D] border-[#16958E]'
                  }`}
                  aria-label={`نقطة ${idx + 1}`}
                >
                  {quizHit ? <Check className="w-4 h-4" /> : idx + 1}
                </button>
              );
            })}
          </div>
          {data.caption && (
            <p className="text-[11px] font-semibold text-slate-500 text-center">{data.caption}</p>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لم يتم إرفاق صورة للرسم التفاعلي بعد.
        </div>
      )}

      {viewMode === 'explore' && activePin && (
        <div className="p-4 rounded-2xl bg-[#BCEBFF]/25 border border-[#16958E]/30">
          <div className="flex items-center gap-2 text-[#071A3D] font-extrabold text-sm">
            <MapPin className="w-4 h-4 text-[#16958E]" />
            <span>{activePin.label}</span>
          </div>
          {activePin.explanation && (
            <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
              {activePin.explanation}
            </p>
          )}
        </div>
      )}

      {viewMode === 'explore' && pins.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {pins.map((pin, idx) => {
            const revealed = revealedIds.includes(pin.id);
            const active = activePinId === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => handleSelectPin(pin.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#071A3D] border-[#071A3D] text-white'
                    : revealed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                {idx + 1}. {revealed ? pin.label : 'اضغط للكشف'}
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        disabled={
          viewMode === 'quiz'
            ? !allQuizzed && !alreadyCompleted
            : !allRevealed && !alreadyCompleted
        }
        onClick={() => onComplete(viewMode === 'quiz' ? quizScore : 100)}
        className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
      >
        {viewMode === 'quiz'
          ? allQuizzed || alreadyCompleted
            ? `أحسنت! إتمام تسمية الرسم (الدقة ${quizScore}%)`
            : 'حدد جميع الأجزاء المطلوبة على الرسم'
          : allRevealed || alreadyCompleted
          ? 'تم استكشاف جميع الأجزاء — متابعة'
          : 'استكشف جميع النقاط المرقّمة لإتمام النشاط'}
      </button>
    </div>
  );
};

/* ==================== 5. ORDERING ==================== */
const OrderingActivity: React.FC<{
  data: JourneyOrderingActivityData;
  alreadyCompleted: boolean;
  onComplete: (scorePercent?: number) => void;
}> = ({ data, alreadyCompleted, onComplete }) => {
  const canonicalSteps = useMemo(() => (Array.isArray(data?.steps) ? data.steps : []), [data]);
  const [items, setItems] = useState(() =>
    alreadyCompleted ? [...canonicalSteps] : shuffleDeterministic(canonicalSteps)
  );
  const [result, setResult] = useState<{
    isCorrect: boolean;
    correctPositions: number;
    total: number;
  } | null>(null);

  useEffect(() => {
    setItems(alreadyCompleted ? [...canonicalSteps] : shuffleDeterministic(canonicalSteps));
    setResult(null);
  }, [canonicalSteps, alreadyCompleted]);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next);
    setResult(null);
  };

  const handleCheck = () => {
    const res = checkOrderingSubmission(
      items.map((s) => s.id),
      canonicalSteps.map((s) => s.id)
    );
    setResult(res);
  };

  const handleReset = () => {
    setItems(shuffleDeterministic(canonicalSteps));
    setResult(null);
  };

  const passed = Boolean(result?.isCorrect) || alreadyCompleted;

  return (
    <div className="space-y-4">
      {data.prompt && (
        <p className="text-sm font-extrabold text-[#071A3D] leading-relaxed">{data.prompt}</p>
      )}
      <p className="text-xs text-slate-500 font-semibold">
        استخدم أسهم الصعود والنزول لترتيب الخطوات في تسلسلها الصحيح من الأعلى للأسفل.
      </p>

      <div className="space-y-2.5">
        {items.map((step, idx) => {
          const isExact = result && canonicalSteps[idx]?.id === step.id;
          const isWrong = result && canonicalSteps[idx]?.id !== step.id;
          return (
            <div
              key={step.id}
              className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all ${
                isExact
                  ? 'bg-emerald-50 border-emerald-300'
                  : isWrong
                  ? 'bg-rose-50 border-rose-300'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-full bg-[#071A3D] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <p className="text-sm font-bold text-[#071A3D] leading-snug">{step.text}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label="تحريك لأعلى"
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#BCEBFF]/60 disabled:opacity-35 flex items-center justify-center text-[#071A3D] cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label="تحريك لأسفل"
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#BCEBFF]/60 disabled:opacity-35 flex items-center justify-center text-[#071A3D] cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {result && (
        <div
          className={`p-4 rounded-2xl border text-sm font-bold ${
            result.isCorrect
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <p>
            {result.isCorrect
              ? 'ترتيب صحيح بالكامل!'
              : `${result.correctPositions} من ${result.total} خطوات في مكانها الصحيح — حاول تعديل الترتيب.`}
          </p>
          {result.isCorrect && data.explanation && (
            <p className="text-xs font-medium mt-1.5 leading-relaxed opacity-90">
              {data.explanation}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        {!passed ? (
          <>
            <button
              type="button"
              onClick={handleCheck}
              className="flex-1 py-3.5 rounded-2xl bg-[#071A3D] hover:bg-[#0d285a] text-white font-extrabold text-sm cursor-pointer"
            >
              تحقّق من الترتيب
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة خلط
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onComplete(100)}
            className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
          >
            إتمام نشاط الترتيب — متابعة
          </button>
        )}
      </div>
    </div>
  );
};

/* ==================== 6. TRUE / FALSE (SINGLE LEGACY + MULTI-STATEMENT) ==================== */
const TrueFalseActivity: React.FC<{
  data: JourneyTrueFalseActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (scorePercent?: number) => void;
}> = ({ data, alreadyCompleted, context, onComplete }) => {
  const statements = useMemo(() => {
    if (Array.isArray(data?.statements) && data.statements.length > 0) {
      return data.statements;
    }
    return [
      {
        id: 'legacy_single',
        statement: data?.statement || '',
        correctAnswer: Boolean(data?.correctAnswer),
        explanation: data?.explanation || '',
        imageUrl: data?.imageUrl,
        imageCaption: data?.imageCaption,
        medicalTermEn: data?.medicalTermEn,
      },
    ];
  }, [data]);

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(
    alreadyCompleted && statements.length === 1 ? statements[0].correctAnswer : null
  );
  const [results, setResults] = useState<Record<string, boolean>>({});

  const current = statements[index];
  const isCorrect = picked !== null && current && picked === current.correctAnswer;
  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent =
    statements.length > 0 ? Math.round((correctCount / statements.length) * 100) : 100;

  const handlePick = (val: boolean) => {
    if (!current || picked !== null) return;
    setPicked(val);
    const ok = val === current.correctAnswer;
    setResults((prev) => ({ ...prev, [current.id]: ok }));
    context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
    if (!ok) {
      context?.onRecordMistake?.(
        {
          id: current.id,
          kind: 'true_false',
          prompt: current.statement,
          correctBoolean: current.correctAnswer,
          explanation: current.explanation,
          imageUrl: current.imageUrl,
          medicalTermEn: current.medicalTermEn,
          topicTag: context?.lesson?.titleAr,
        },
        'true_false'
      );
    }
  };

  if (!current) return null;

  return (
    <div className="space-y-4">
      {statements.length > 1 && (
        <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
          <span>
            عبارة {index + 1} من {statements.length}
          </span>
          <span className="text-[#16958E]">
            الصحيح: {correctCount}/{Object.keys(results).length}
          </span>
        </div>
      )}

      {current.imageUrl && (
        <ResilientMedicalImage src={current.imageUrl} caption={current.imageCaption} />
      )}

      <div className="p-5 sm:p-6 rounded-3xl bg-[#F6FAFB] border-2 border-slate-200 text-center space-y-2">
        <p className="text-[11px] font-extrabold text-[#16958E]">
          هل العبارة التالية صحيحة أم خاطئة؟
        </p>
        {data.context && index === 0 && (
          <p className="text-xs font-semibold text-slate-500">{data.context}</p>
        )}
        <p className="text-base sm:text-lg font-extrabold text-[#071A3D] leading-relaxed">
          {current.statement}
        </p>
        {current.medicalTermEn && (
          <p dir="ltr" className="text-xs font-extrabold text-[#16958E]">
            {current.medicalTermEn}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={picked !== null}
          onClick={() => handlePick(true)}
          className={`py-4 rounded-2xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            picked !== null && current.correctAnswer === true
              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
              : picked === true && current.correctAnswer !== true
              ? 'bg-rose-50 border-rose-500 text-rose-800'
              : 'bg-white border-slate-200 hover:border-[#16958E] text-[#071A3D]'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          صح
        </button>

        <button
          type="button"
          disabled={picked !== null}
          onClick={() => handlePick(false)}
          className={`py-4 rounded-2xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            picked !== null && current.correctAnswer === false
              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
              : picked === false && current.correctAnswer !== false
              ? 'bg-rose-50 border-rose-500 text-rose-800'
              : 'bg-white border-slate-200 hover:border-[#16958E] text-[#071A3D]'
          }`}
        >
          <XCircle className="w-5 h-5" />
          خطأ
        </button>
      </div>

      {picked !== null && (
        <div
          className={`p-4 rounded-2xl border text-sm ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <p className="font-extrabold mb-1">
            {isCorrect ? 'إجابة صحيحة!' : 'ليست الإجابة الدقيقة — تعرّف على التفسير:'}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed">{current.explanation}</p>
        </div>
      )}

      <button
        type="button"
        disabled={picked === null && !alreadyCompleted}
        onClick={() => {
          context?.onEnoMoodChange?.('idle');
          if (index < statements.length - 1) {
            setIndex((i) => i + 1);
            setPicked(null);
          } else {
            onComplete(scorePercent);
          }
        }}
        className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
      >
        {picked !== null || alreadyCompleted
          ? index < statements.length - 1
            ? 'العبارة التالية'
            : 'متابعة للخطوة التالية'
          : 'اختر صح أو خطأ للمتابعة'}
      </button>
    </div>
  );
};

/* ==================== 7. QUICK CHALLENGE ==================== */
const QuickChallengeActivity: React.FC<{
  data: JourneyQuickChallengeActivityData;
  alreadyCompleted: boolean;
  onComplete: (scorePercent?: number) => void;
}> = ({ data, alreadyCompleted, onComplete }) => {
  const items = useMemo(() => (Array.isArray(data?.items) ? data.items : []), [data]);
  const passThreshold = Math.max(0, Math.min(100, data?.passScorePercent ?? 70));
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = items.length > 0 && items.every((q) => typeof answers[q.id] === 'number');
  const correctCount = items.reduce((sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
  const scorePercent = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 100;
  const passed = scorePercent >= passThreshold;

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لا توجد عناصر تحدٍ سريع مضافة بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete(100)}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>درجة الاجتياز المطلوبة: {passThreshold}%</span>
        <span>{items.length} فقرات سريعة</span>
      </div>

      {items.map((item, qIdx) => {
        const picked = answers[item.id];
        return (
          <div key={item.id} className="p-4 sm:p-5 rounded-3xl bg-[#F6FAFB] border border-slate-200 space-y-3">
            <p className="text-sm sm:text-base font-extrabold text-[#071A3D] leading-relaxed">
              {qIdx + 1}. {item.prompt}
            </p>
            <div className="space-y-2">
              {item.options.map((opt, oIdx) => {
                const isSelected = picked === oIdx;
                const isRightOption = submitted && oIdx === item.correctIndex;
                const isWrongSelected = submitted && isSelected && oIdx !== item.correctIndex;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: oIdx }))}
                    className={`w-full p-3 rounded-2xl border-2 text-right text-sm font-bold transition-all cursor-pointer ${
                      isRightOption
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : isWrongSelected
                        ? 'bg-rose-50 border-rose-500 text-rose-900'
                        : isSelected
                        ? 'bg-[#071A3D] border-[#071A3D] text-white'
                        : 'bg-white border-slate-200 hover:border-[#16958E] text-[#071A3D]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <span className="font-extrabold text-[#071A3D]">التفسير: </span>
                {item.explanation}
              </div>
            )}
          </div>
        );
      })}

      {submitted && (
        <div
          className={`p-4 rounded-2xl border text-sm font-bold ${
            passed
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          نتيجتك: {scorePercent}% ({correctCount}/{items.length}) —{' '}
          {passed
            ? 'أحسنت! اجتزت التحدي السريع بنجاح.'
            : `تحتاج إلى ${passThreshold}% على الأقل للاجتياز. راجع التفسير وأعد المحاولة.`}
        </div>
      )}

      {!submitted ? (
        <button
          type="button"
          disabled={!allAnswered}
          onClick={() => setSubmitted(true)}
          className="w-full py-3.5 rounded-2xl bg-[#071A3D] hover:bg-[#0d285a] disabled:bg-slate-200 disabled:text-slate-500 text-white font-extrabold text-sm cursor-pointer"
        >
          عرض النتيجة والتحقق
        </button>
      ) : passed || alreadyCompleted ? (
        <button
          type="button"
          onClick={() => onComplete(scorePercent)}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          إتمام التحدي السريع — متابعة
        </button>
      ) : (
        <button
          type="button"
          onClick={handleRetry}
          className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          إعادة المحاولة
        </button>
      )}
    </div>
  );
};

/* ==================== MAIN DISPATCHER (ALL 15 ACTIVITY TYPES) ==================== */
export const JourneyActivityRenderer: React.FC<JourneyActivityRendererProps> = ({
  activity,
  alreadyCompleted,
  onComplete,
  context,
}) => {
  const mergedContext: ActivityRuntimeContext = {
    ...context,
    activityId: activity.id,
  };

  switch (activity.type) {
    case 'reading':
      return (
        <ReadingActivity
          data={activity.data as JourneyReadingActivityData}
          alreadyCompleted={alreadyCompleted}
          onComplete={() => onComplete(100)}
        />
      );
    case 'flashcards':
      return (
        <FlashcardsActivity
          data={activity.data as JourneyFlashcardsActivityData}
          alreadyCompleted={alreadyCompleted}
          onComplete={() => onComplete(100)}
        />
      );
    case 'matching':
      return (
        <MatchingActivity
          data={activity.data as JourneyMatchingActivityData}
          alreadyCompleted={alreadyCompleted}
          onComplete={onComplete}
        />
      );
    case 'diagram_label':
      return (
        <DiagramLabelActivity
          data={activity.data as JourneyDiagramLabelActivityData}
          alreadyCompleted={alreadyCompleted}
          onComplete={onComplete}
        />
      );
    case 'ordering':
      return (
        <OrderingActivity
          data={activity.data as JourneyOrderingActivityData}
          alreadyCompleted={alreadyCompleted}
          onComplete={onComplete}
        />
      );
    case 'true_false':
      return (
        <TrueFalseActivity
          data={activity.data as JourneyTrueFalseActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={onComplete}
        />
      );
    case 'quick_challenge':
      return (
        <QuickChallengeActivity
          data={activity.data as JourneyQuickChallengeActivityData}
          alreadyCompleted={alreadyCompleted}
          onComplete={onComplete}
        />
      );
    case 'medical_mcq':
      return (
        <MedicalMcqActivity
          data={activity.data as JourneyMedicalMcqActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    case 'fill_blank':
      return (
        <FillBlankActivity
          data={activity.data as JourneyFillBlankActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    case 'image_identification':
      return (
        <ImageIdentificationActivity
          data={activity.data as JourneyImageIdActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    case 'timed_challenge':
      return (
        <TimedChallengeActivity
          data={activity.data as JourneyTimedChallengeActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    case 'clinical_case':
      return (
        <ClinicalCaseActivity
          data={activity.data as JourneyClinicalCaseActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    case 'mistakes_review':
      return (
        <MistakesReviewActivity
          data={activity.data as JourneyMistakesReviewActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    case 'unit_review':
      return (
        <UnitReviewActivity
          data={activity.data as JourneyUnitReviewActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    case 'legendary_challenge':
      return (
        <LegendaryChallengeActivity
          data={activity.data as JourneyLegendaryChallengeActivityData}
          alreadyCompleted={alreadyCompleted}
          context={mergedContext}
          onComplete={(p) => onComplete(p.scorePercent)}
        />
      );
    default:
      return (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-500">
          نوع نشاط غير مدعوم.
        </div>
      );
  }
};
