import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Lock,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Timer,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserRound,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import {
  JourneyActivityType,
  JourneyClinicalCaseActivityData,
  JourneyEmbeddedQuestion,
  JourneyFillBlankActivityData,
  JourneyImageIdActivityData,
  JourneyLegendaryChallengeActivityData,
  JourneyLesson,
  JourneyMedicalMcqActivityData,
  JourneyMistakeRecord,
  JourneyMistakesReviewActivityData,
  JourneyTimedChallengeActivityData,
  JourneyUnitReviewActivityData,
} from '../../../../types/journey';
import {
  buildAttemptStorageKey,
  buildTimerStorageKey,
  clearPersistentTimer,
  computeTopicBreakdown,
  extractEmbeddedQuestionsFromLessons,
  getLegendaryAttempts,
  getOrInitPersistentTimerEndAt,
  getRemainingSecondsFromEndAt,
  gradeEmbeddedQuestion,
  gradeFillBlankItem,
  recordLegendaryAttempt,
  shuffleList,
  splitPromptOnBlanks,
} from '../../journeyActivityEngine';
import { JourneyService } from '../../../../services/journeyService';
import type { EnoMood } from '../EnoCharacter';

export interface ActivityRuntimeContext {
  userId?: string | null;
  lesson?: JourneyLesson;
  activityId?: string;
  unitLessons?: JourneyLesson[];
  previewMode?: boolean;
  onRecordMistake?: (question: JourneyEmbeddedQuestion, activityType: JourneyActivityType) => void;
  onResolveMistake?: (mistakeId: string) => void;
  onEnoMoodChange?: (mood: EnoMood) => void;
}

export interface ActivityCompletionPayload {
  scorePercent?: number;
  passed?: boolean;
}

/* ==================== SHARED HELPERS ==================== */

export const ResilientMedicalImage: React.FC<{
  src: string;
  caption?: string;
  maxHeightClass?: string;
}> = ({ src, caption, maxHeightClass = 'max-h-64' }) => {
  const [failed, setFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  if (!src) return null;

  if (failed) {
    return (
      <div className="w-full rounded-2xl border-2 border-dashed border-slate-200 bg-[#F6FAFB] p-5 flex flex-col items-center justify-center text-center gap-2">
        <ImageIcon className="w-7 h-7 text-slate-400" />
        <p className="text-xs font-bold text-slate-500">
          {caption || 'تعذّر تحميل الصورة التوضيحية مؤقتاً'}
        </p>
      </div>
    );
  }

  return (
    <>
      <figure className="space-y-1.5">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="group relative w-full rounded-2xl border border-slate-200 bg-white overflow-hidden cursor-zoom-in block"
          aria-label="تكبير الصورة"
        >
          <img
            src={src}
            alt={caption || 'صورة طبية تعليمية'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full ${maxHeightClass} object-contain bg-[#F6FAFB] p-2`}
          />
          <span className="absolute bottom-2 left-2 w-8 h-8 rounded-xl bg-white/90 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:text-[#16958E]">
            <ZoomIn className="w-4 h-4" />
          </span>
        </button>
        {caption && (
          <figcaption className="text-[11px] font-semibold text-slate-500 text-center">
            {caption}
          </figcaption>
        )}
      </figure>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="إغلاق الصورة"
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white text-[#071A3D] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={src}
            alt={caption || 'صورة مكبّرة'}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] object-contain rounded-2xl bg-white p-2"
          />
        </div>
      )}
    </>
  );
};

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Reusable single embedded question renderer supporting MCQ, Image ID, True/False, and Fill-in-the-Blank.
 */
const EmbeddedQuestionCard: React.FC<{
  question: JourneyEmbeddedQuestion;
  locked: boolean;
  onAnswered: (isCorrect: boolean) => void;
  submitLabel?: string;
  hideExplanation?: boolean;
}> = ({ question, locked, onAnswered, submitLabel = 'تحقق من الإجابة', hideExplanation = false }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
  const [blankAnswers, setBlankAnswers] = useState<string[]>(() =>
    (question.blanks || []).map(() => '')
  );
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    setSelectedIndex(null);
    setSelectedBool(null);
    setBlankAnswers((question.blanks || []).map(() => ''));
    setSubmitted(false);
    setIsCorrect(null);
  }, [question.id]);

  const canSubmit = useMemo(() => {
    if (question.kind === 'mcq' || question.kind === 'image_id') return selectedIndex !== null;
    if (question.kind === 'true_false') return selectedBool !== null;
    if (question.kind === 'fill_blank') {
      const blanks = question.blanks || [];
      return blanks.length > 0 && blanks.every((_, i) => (blankAnswers[i] || '').trim().length > 0);
    }
    return false;
  }, [question, selectedIndex, selectedBool, blankAnswers]);

  const handleCheck = () => {
    if (!canSubmit || submitted || locked) return;
    const correct = gradeEmbeddedQuestion(question, {
      selectedIndex,
      selectedBoolean: selectedBool,
      blankAnswers,
    });
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswered(correct);
  };

  const parts = question.kind === 'fill_blank' ? splitPromptOnBlanks(question.promptTemplate || question.prompt) : [];
  const blanks = question.blanks || [];
  const wordBank = question.wordBank || [];
  const usedBankWords = new Set(blankAnswers.filter(Boolean));

  const fillNextEmptyBlank = (word: string) => {
    if (submitted || locked) return;
    const emptyIdx = blankAnswers.findIndex((v) => !v);
    if (emptyIdx === -1) return;
    const next = [...blankAnswers];
    next[emptyIdx] = word;
    setBlankAnswers(next);
  };

  const clearBlankAt = (idx: number) => {
    if (submitted || locked) return;
    const next = [...blankAnswers];
    next[idx] = '';
    setBlankAnswers(next);
  };

  return (
    <div className="space-y-4">
      {question.imageUrl && (
        <ResilientMedicalImage src={question.imageUrl} caption={question.imageCaption} />
      )}

      {question.medicalTermEn && (
        <p dir="ltr" className="text-xs font-extrabold text-[#16958E] text-right">
          {question.medicalTermEn}
        </p>
      )}

      {question.kind === 'fill_blank' ? (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F6FAFB] border border-slate-200 text-[#071A3D] text-sm sm:text-base font-bold leading-loose">
            {parts.map((seg, i) => (
              <React.Fragment key={i}>
                <span>{seg}</span>
                {i < blanks.length && (
                  question.inputMode === 'word_bank' ? (
                    <button
                      type="button"
                      onClick={() => clearBlankAt(i)}
                      className={`inline-flex items-center justify-center min-w-[92px] mx-1 px-2.5 py-1 rounded-xl border-2 text-xs sm:text-sm font-extrabold align-middle transition-colors cursor-pointer ${
                        submitted
                          ? gradeFillBlankItem({ blanks: [blanks[i]] }, [blankAnswers[i] || '']).allCorrect
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'bg-rose-50 border-rose-500 text-rose-800'
                          : blankAnswers[i]
                          ? 'bg-[#BCEBFF]/45 border-[#16958E] text-[#071A3D]'
                          : 'bg-white border-dashed border-slate-400 text-slate-400'
                      }`}
                    >
                      {blankAnswers[i] || `فراغ ${i + 1}`}
                    </button>
                  ) : (
                    <input
                      type="text"
                      dir="auto"
                      disabled={submitted || locked}
                      value={blankAnswers[i] || ''}
                      onChange={(e) => {
                        const next = [...blankAnswers];
                        next[i] = e.target.value;
                        setBlankAnswers(next);
                      }}
                      placeholder={`فراغ ${i + 1}`}
                      className={`inline-block w-36 sm:w-44 mx-1 px-2.5 py-1 rounded-xl border-2 text-xs sm:text-sm font-bold text-center outline-none ${
                        submitted
                          ? gradeFillBlankItem({ blanks: [blanks[i]] }, [blankAnswers[i] || '']).allCorrect
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                            : 'bg-rose-50 border-rose-500 text-rose-900'
                          : 'bg-white border-[#BCEBFF] focus:border-[#16958E] text-[#071A3D]'
                      }`}
                    />
                  )
                )}
              </React.Fragment>
            ))}
          </div>

          {question.inputMode === 'word_bank' && wordBank.length > 0 && !submitted && (
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold text-slate-500">اختر الكلمة المناسبة من البنك:</p>
              <div className="flex flex-wrap gap-2">
                {wordBank.map((w, idx) => {
                  const used = usedBankWords.has(w);
                  return (
                    <button
                      key={`${w}_${idx}`}
                      type="button"
                      disabled={used || locked}
                      onClick={() => fillNextEmptyBlank(w)}
                      className={`px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-50 cursor-default'
                          : 'bg-white border-slate-200 hover:border-[#16958E] text-[#071A3D]'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {submitted && !isCorrect && (
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-bold text-emerald-900">
              الإجابة الصحيحة:{' '}
              {blanks.map((b, i) => `(${i + 1}) ${b.acceptedAnswers?.[0] || ''}`).join(' • ')}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm sm:text-base font-extrabold text-[#071A3D] leading-relaxed">
          {question.prompt}
        </p>
      )}

      {(question.kind === 'mcq' || question.kind === 'image_id') && (
        <div className="space-y-2">
          {(question.options || []).map((opt, idx) => {
            const isSelected = selectedIndex === idx;
            const isRight = submitted && idx === question.correctIndex;
            const isWrong = submitted && isSelected && idx !== question.correctIndex;
            return (
              <button
                key={idx}
                type="button"
                disabled={submitted || locked}
                onClick={() => setSelectedIndex(idx)}
                className={`w-full p-3.5 rounded-2xl border-2 text-right text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  isRight
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : isWrong
                    ? 'bg-rose-50 border-rose-500 text-rose-900'
                    : isSelected
                    ? 'bg-[#BCEBFF]/40 border-[#16958E] text-[#071A3D]'
                    : 'bg-white border-slate-200 hover:border-[#16958E]/60 text-[#071A3D]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                      isRight
                        ? 'bg-emerald-500 text-white'
                        : isWrong
                        ? 'bg-rose-500 text-white'
                        : isSelected
                        ? 'bg-[#16958E] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </span>
                {isRight && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                {isWrong && <XCircle className="w-5 h-5 text-rose-500 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      {question.kind === 'true_false' && (
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { val: true, label: 'صحيحة', Icon: CheckCircle2 },
              { val: false, label: 'خطأ', Icon: XCircle },
            ] as const
          ).map(({ val, label, Icon }) => {
            const isSelected = selectedBool === val;
            const isRight = submitted && question.correctBoolean === val;
            const isWrong = submitted && isSelected && question.correctBoolean !== val;
            return (
              <button
                key={String(val)}
                type="button"
                disabled={submitted || locked}
                onClick={() => setSelectedBool(val)}
                className={`py-4 px-3 rounded-2xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isRight
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : isWrong
                    ? 'bg-rose-50 border-rose-500 text-rose-800'
                    : isSelected
                    ? 'bg-[#BCEBFF]/45 border-[#16958E] text-[#071A3D]'
                    : 'bg-white border-slate-200 hover:border-[#16958E] text-[#071A3D]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {!submitted && (
        <button
          type="button"
          disabled={!canSubmit || locked}
          onClick={handleCheck}
          className="w-full py-3 rounded-2xl bg-[#071A3D] hover:bg-[#0d285a] disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm cursor-pointer transition-colors"
        >
          {submitLabel}
        </button>
      )}

      {submitted && !hideExplanation && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-1 ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <p className="font-extrabold">
            {isCorrect ? 'إجابة صحيحة!' : 'إجابة غير دقيقة'}
          </p>
          {question.explanation && (
            <p className="leading-relaxed font-semibold opacity-95">{question.explanation}</p>
          )}
        </div>
      )}
    </div>
  );
};

/* ==================== 1. MEDICAL MCQ ==================== */
export const MedicalMcqActivity: React.FC<{
  data: JourneyMedicalMcqActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, alreadyCompleted, context, onComplete }) => {
  const items = useMemo(() => (Array.isArray(data?.items) ? data.items : []), [data]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [answeredCurrent, setAnsweredCurrent] = useState(false);

  const current = items[index];

  useEffect(() => {
    setIndex(0);
    setResults({});
    setAnsweredCurrent(false);
  }, [items]);

  if (!current) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لا توجد أسئلة اختيار من متعدد في هذا النشاط بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const questionObj: JourneyEmbeddedQuestion = {
    id: current.id,
    kind: 'mcq',
    prompt: current.prompt,
    imageUrl: current.imageUrl,
    imageCaption: current.imageCaption,
    medicalTermEn: current.medicalTermEn,
    topicTag: current.topicTag || context?.lesson?.titleAr,
    options: current.options,
    correctIndex: current.correctIndex,
    explanation: current.explanation,
  };

  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 100;

  const handleAnswered = (ok: boolean) => {
    setResults((prev) => ({ ...prev, [current.id]: ok }));
    setAnsweredCurrent(true);
    context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
    if (!ok) {
      context?.onRecordMistake?.(questionObj, 'medical_mcq');
    }
  };

  const handleNext = () => {
    context?.onEnoMoodChange?.('idle');
    if (index < items.length - 1) {
      setIndex((i) => i + 1);
      setAnsweredCurrent(false);
    } else {
      onComplete({ scorePercent, passed: true });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
        <span>
          سؤال {index + 1} من {items.length}
        </span>
        {Object.keys(results).length > 0 && (
          <span className="text-[#16958E]">
            الصحيح: {correctCount}/{Object.keys(results).length}
          </span>
        )}
      </div>

      <EmbeddedQuestionCard
        question={questionObj}
        locked={false}
        onAnswered={handleAnswered}
      />

      {(answeredCurrent || alreadyCompleted) && (
        <button
          type="button"
          onClick={handleNext}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {index < items.length - 1 ? 'السؤال التالي' : `إتمام النشاط (الدقة ${scorePercent}%)`}
        </button>
      )}
    </div>
  );
};

/* ==================== 2. FILL IN THE BLANK ==================== */
export const FillBlankActivity: React.FC<{
  data: JourneyFillBlankActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, alreadyCompleted, context, onComplete }) => {
  const items = useMemo(() => (Array.isArray(data?.items) ? data.items : []), [data]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [answeredCurrent, setAnsweredCurrent] = useState(false);

  const current = items[index];

  if (!current) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لا توجد فقرات إكمال فراغ مضافة بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const questionObj: JourneyEmbeddedQuestion = {
    id: current.id,
    kind: 'fill_blank',
    prompt: current.promptTemplate,
    promptTemplate: current.promptTemplate,
    blanks: current.blanks,
    inputMode: current.inputMode,
    wordBank: current.wordBank,
    imageUrl: current.imageUrl,
    medicalTermEn: current.medicalTermEn,
    topicTag: current.topicTag || context?.lesson?.titleAr,
    explanation: current.explanation,
  };

  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 100;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
        <span>
          فقرة {index + 1} من {items.length}
        </span>
        <span className="text-[#16958E]">
          {current.inputMode === 'word_bank' ? 'اختيار من بنك الكلمات' : 'كتابة مباشرة'}
        </span>
      </div>

      <EmbeddedQuestionCard
        question={questionObj}
        locked={false}
        onAnswered={(ok) => {
          setResults((prev) => ({ ...prev, [current.id]: ok }));
          setAnsweredCurrent(true);
          context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
          if (!ok) context?.onRecordMistake?.(questionObj, 'fill_blank');
        }}
      />

      {(answeredCurrent || alreadyCompleted) && (
        <button
          type="button"
          onClick={() => {
            context?.onEnoMoodChange?.('idle');
            if (index < items.length - 1) {
              setIndex((i) => i + 1);
              setAnsweredCurrent(false);
            } else {
              onComplete({ scorePercent, passed: true });
            }
          }}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {index < items.length - 1 ? 'الفقرة التالية' : `إتمام النشاط (الدقة ${scorePercent}%)`}
        </button>
      )}
    </div>
  );
};

/* ==================== 3. IMAGE IDENTIFICATION ==================== */
export const ImageIdentificationActivity: React.FC<{
  data: JourneyImageIdActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, alreadyCompleted, context, onComplete }) => {
  const items = useMemo(() => (Array.isArray(data?.items) ? data.items : []), [data]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [answeredCurrent, setAnsweredCurrent] = useState(false);

  const current = items[index];
  if (!current) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لا توجد صور تعليمية مضافة في هذا التحدي بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const questionObj: JourneyEmbeddedQuestion = {
    id: current.id,
    kind: 'image_id',
    prompt: current.prompt,
    imageUrl: current.imageUrl,
    imageCaption: current.imageCaption,
    topicTag: current.categoryTag || context?.lesson?.titleAr,
    options: current.options,
    correctIndex: current.correctIndex,
    explanation: current.explanation,
  };

  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 100;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
        <span>
          صورة {index + 1} من {items.length}
        </span>
        {current.categoryTag && (
          <span className="text-[#16958E] font-extrabold">{current.categoryTag}</span>
        )}
      </div>

      <EmbeddedQuestionCard
        question={questionObj}
        locked={false}
        onAnswered={(ok) => {
          setResults((prev) => ({ ...prev, [current.id]: ok }));
          setAnsweredCurrent(true);
          context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
          if (!ok) context?.onRecordMistake?.(questionObj, 'image_identification');
        }}
      />

      {(answeredCurrent || alreadyCompleted) && (
        <button
          type="button"
          onClick={() => {
            context?.onEnoMoodChange?.('idle');
            if (index < items.length - 1) {
              setIndex((i) => i + 1);
              setAnsweredCurrent(false);
            } else {
              onComplete({ scorePercent, passed: true });
            }
          }}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {index < items.length - 1 ? 'الصورة التالية' : `إتمام التحديد (الدقة ${scorePercent}%)`}
        </button>
      )}
    </div>
  );
};

/* ==================== 4. TIMED CHALLENGE (PERSISTENT TIMER) ==================== */
export const TimedChallengeActivity: React.FC<{
  data: JourneyTimedChallengeActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, alreadyCompleted, context, onComplete }) => {
  const pool = useMemo(() => {
    const inlineItems = Array.isArray(data?.items) ? data.items : [];
    const referenced =
      data?.sourceLessonIds && data.sourceLessonIds.length > 0 && context?.unitLessons
        ? extractEmbeddedQuestionsFromLessons(context.unitLessons, data.sourceLessonIds, {
            includeDraftActivities: context?.previewMode,
          })
        : [];
    const combined = [...inlineItems, ...referenced];
    return combined;
  }, [data, context?.unitLessons, context?.previewMode]);

  const totalSeconds = Math.max(15, Number(data?.totalSeconds) || 90);
  const perQuestionSeconds = data?.perQuestionSeconds && data.perQuestionSeconds >= 5
    ? Math.round(data.perQuestionSeconds)
    : 0;
  const passScore = Math.max(0, Math.min(100, Number(data?.passScorePercent) || 60));

  const storageKey = buildTimerStorageKey(
    context?.userId || null,
    context?.lesson?.id || 'lesson',
    context?.activityId || 'timed'
  );

  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [qRemaining, setQRemaining] = useState(perQuestionSeconds);
  const endAtRef = useRef<number | null>(null);

  // Resume existing active timer automatically if user refreshed mid-challenge
  useEffect(() => {
    if (typeof window === 'undefined' || pool.length === 0) return;
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      const endAt = getOrInitPersistentTimerEndAt(storageKey, totalSeconds);
      const rem = getRemainingSecondsFromEndAt(endAt);
      if (rem > 0) {
        endAtRef.current = endAt;
        setRemainingSeconds(rem);
        setStarted(true);
      } else {
        clearPersistentTimer(storageKey);
      }
    }
  }, [storageKey, totalSeconds, pool.length]);

  useEffect(() => {
    if (!started || finished) return;
    const tick = () => {
      if (!endAtRef.current) return;
      const rem = getRemainingSecondsFromEndAt(endAtRef.current);
      setRemainingSeconds(rem);
      if (rem <= 0) {
        setTimedOut(true);
        setFinished(true);
        clearPersistentTimer(storageKey);
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [started, finished, storageKey]);

  // Optional per-question countdown
  useEffect(() => {
    if (!started || finished || !perQuestionSeconds || answeredCurrent) return;
    setQRemaining(perQuestionSeconds);
    const id = window.setInterval(() => {
      setQRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          const q = pool[index];
          if (q) {
            setResults((r) => ({ ...r, [q.id]: false }));
            setAnsweredCurrent(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, finished, perQuestionSeconds, index, answeredCurrent, pool]);

  const startOrRestart = () => {
    clearPersistentTimer(storageKey);
    const endAt = getOrInitPersistentTimerEndAt(storageKey, totalSeconds);
    endAtRef.current = endAt;
    setRemainingSeconds(getRemainingSecondsFromEndAt(endAt));
    setIndex(0);
    setResults({});
    setAnsweredCurrent(false);
    setTimedOut(false);
    setFinished(false);
    setStarted(true);
  };

  if (pool.length === 0) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لا توجد أسئلة متاحة في تحدي السرعة بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent = Math.round((correctCount / pool.length) * 100);
  const passed = scorePercent >= passScore;

  if (!started) {
    return (
      <div className="p-6 rounded-3xl bg-[#F6FAFB] border border-slate-200 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#071A3D] text-[#BCEBFF] flex items-center justify-center mx-auto">
          <Timer className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-[#071A3D]">تحدي السرعة الطبي</h3>
          <p className="text-xs sm:text-sm text-slate-600">
            أجب عن <span className="font-extrabold text-[#071A3D]">{pool.length}</span> سؤالاً خلال{' '}
            <span className="font-extrabold text-[#16958E]">{formatClock(totalSeconds)}</span>
            {perQuestionSeconds > 0 ? ` (بحد أقصى ${perQuestionSeconds} ثانية للسؤال)` : ''}.
          </p>
          <p className="text-[11px] font-bold text-slate-500">
            درجة الاجتياز: {passScore}% • المؤقت محفوظ حتى عند تحديث الصفحة
          </p>
        </div>
        <button
          type="button"
          onClick={startOrRestart}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          ابدأ التحدي الزمني
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="p-6 rounded-3xl bg-[#F6FAFB] border border-slate-200 text-center space-y-4">
        <div
          className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
            passed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}
        >
          {timedOut ? <Clock className="w-7 h-7" /> : <Trophy className="w-7 h-7" />}
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-[#071A3D]">
            {timedOut ? 'انتهى الوقت!' : passed ? 'أداء رائع وسريع!' : 'حاول تحسين سرعتك ودقتك'}
          </h3>
          <p className="text-sm font-bold text-slate-600">
            النتيجة: {scorePercent}% ({correctCount}/{pool.length}) — المطلوب {passScore}%
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          {!passed && (
            <button
              type="button"
              onClick={startOrRestart}
              className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة المحاولة
            </button>
          )}
          {(passed || alreadyCompleted) && (
            <button
              type="button"
              onClick={() => onComplete({ scorePercent, passed: true })}
              className="flex-1 py-3 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
            >
              إتمام تحدي السرعة — متابعة
            </button>
          )}
        </div>
      </div>
    );
  }

  const current = pool[index];
  const lowTime = remainingSeconds <= 15;

  const advance = () => {
    if (index < pool.length - 1) {
      setIndex((i) => i + 1);
      setAnsweredCurrent(false);
    } else {
      clearPersistentTimer(storageKey);
      setFinished(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F6FAFB] border border-slate-200">
        <span className="text-xs font-extrabold text-slate-600">
          سؤال {index + 1} / {pool.length}
        </span>
        <div className="flex items-center gap-2 tabular-nums">
          {perQuestionSeconds > 0 && (
            <span className="text-xs font-extrabold text-amber-700">
              السؤال: {qRemaining}ث
            </span>
          )}
          <span
            className={`px-3 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 ${
              lowTime ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-[#071A3D] text-[#BCEBFF]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatClock(remainingSeconds)}
          </span>
        </div>
      </div>

      <EmbeddedQuestionCard
        question={current}
        locked={false}
        onAnswered={(ok) => {
          setResults((prev) => ({ ...prev, [current.id]: ok }));
          setAnsweredCurrent(true);
          context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
          if (!ok) context?.onRecordMistake?.(current, 'timed_challenge');
          if (data.autoAdvance) {
            window.setTimeout(() => {
              advance();
            }, 650);
          }
        }}
      />

      {answeredCurrent && !data.autoAdvance && (
        <button
          type="button"
          onClick={advance}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {index < pool.length - 1 ? 'السؤال التالي' : 'عرض النتيجة النهائية'}
        </button>
      )}
    </div>
  );
};

/* ==================== 5. CLINICAL CASE ==================== */
export const ClinicalCaseActivity: React.FC<{
  data: JourneyClinicalCaseActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, alreadyCompleted, context, onComplete }) => {
  const stages = useMemo(() => (Array.isArray(data?.stages) ? data.stages : []), [data]);
  const [stageIndex, setStageIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [answeredCurrent, setAnsweredCurrent] = useState(false);

  const visibleSections = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i <= stageIndex; i++) {
      const sec = stages[i]?.revealSection;
      if (sec && sec !== 'none') set.add(sec);
    }
    return set;
  }, [stages, stageIndex]);

  const stage = stages[stageIndex];
  const genderLabel =
    data.patientInfo?.gender === 'female'
      ? 'أنثى'
      : data.patientInfo?.gender === 'male'
      ? 'ذكر'
      : data.patientInfo?.gender || '';

  if (stages.length === 0) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لم تُضف مراحل أسئلة لهذه الحالة السريرية بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent = Math.round((correctCount / stages.length) * 100);

  return (
    <div className="space-y-4">
      {/* Patient Card */}
      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-3 bg-[#071A3D] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserRound className="w-4 h-4 text-[#BCEBFF]" />
            <span className="text-sm font-extrabold">
              {data.patientInfo?.title || 'ملف المريض'}
            </span>
          </div>
          <span className="text-xs font-bold text-[#BCEBFF]">
            {[data.patientInfo?.age, genderLabel].filter(Boolean).join(' • ')}
          </span>
        </div>

        <div className="p-4 space-y-3 text-sm">
          {data.chiefComplaint && (
            <div className="p-3 rounded-2xl bg-[#BCEBFF]/25 border-r-4 border-[#16958E]">
              <p className="text-[11px] font-extrabold text-[#16958E] mb-0.5">الشكوى الرئيسية</p>
              <p className="font-bold text-[#071A3D] leading-relaxed">{data.chiefComplaint}</p>
            </div>
          )}

          {(visibleSections.has('hpi') || stageIndex === 0) && data.hpi && (
            <div className="space-y-1">
              <p className="text-xs font-extrabold text-[#071A3D] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#16958E]" />
                تاريخ المرض الحالي (HPI)
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {data.hpi}
              </p>
            </div>
          )}

          {visibleSections.has('findings') && data.clinicalFindings && (
            <div className="p-3 rounded-2xl bg-[#F6FAFB] border border-slate-200 space-y-1">
              <p className="text-xs font-extrabold text-[#071A3D] flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-[#16958E]" />
                نتائج الفحص السريري
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {data.clinicalFindings}
              </p>
            </div>
          )}

          {visibleSections.has('labs') && data.labResults && (
            <div className="p-3 rounded-2xl bg-[#F6FAFB] border border-slate-200 space-y-1">
              <p className="text-xs font-extrabold text-[#071A3D] flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-[#16958E]" />
                الفحوصات والتحاليل المخبرية
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {data.labResults}
              </p>
            </div>
          )}

          {visibleSections.has('attachments') &&
            data.attachments &&
            data.attachments.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {data.attachments.map((att, idx) => (
                  <ResilientMedicalImage
                    key={idx}
                    src={att.url}
                    caption={att.caption}
                    maxHeightClass="max-h-48"
                  />
                ))}
              </div>
            )}
        </div>
      </div>

      {/* Stage Question */}
      {stage && (
        <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-slate-200 space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-[#16958E]">
              المرحلة {stageIndex + 1} من {stages.length}: {stage.title}
            </span>
          </div>

          {stage.extraNote && (
            <p className="text-xs font-semibold text-slate-600 bg-[#F6FAFB] border border-slate-200 rounded-xl p-2.5">
              {stage.extraNote}
            </p>
          )}

          <EmbeddedQuestionCard
            question={stage.question}
            locked={false}
            onAnswered={(ok) => {
              setResults((prev) => ({ ...prev, [stage.id]: ok }));
              setAnsweredCurrent(true);
              context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
              if (!ok) context?.onRecordMistake?.(stage.question, 'clinical_case');
            }}
          />
        </div>
      )}

      {(answeredCurrent || alreadyCompleted) && (
        <button
          type="button"
          onClick={() => {
            context?.onEnoMoodChange?.('idle');
            if (stageIndex < stages.length - 1) {
              setStageIndex((i) => i + 1);
              setAnsweredCurrent(false);
            } else {
              onComplete({ scorePercent, passed: true });
            }
          }}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {stageIndex < stages.length - 1
            ? 'الانتقال للمرحلة التالية من الحالة'
            : `إنهاء الحالة السريرية (الدقة ${scorePercent}%)`}
        </button>
      )}
    </div>
  );
};

/* ==================== 6. MISTAKES REVIEW ==================== */
export const MistakesReviewActivity: React.FC<{
  data: JourneyMistakesReviewActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, context, onComplete }) => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<JourneyMistakeRecord[]>([]);
  const [index, setIndex] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [resolvedCount, setResolvedCount] = useState(0);

  useEffect(() => {
    let active = true;
    const scope = data?.scope || 'part';
    const maxItems = Math.max(1, Math.min(30, Number(data?.maxItems) || 10));
    const filter = {
      unresolvedOnly: true,
      ...(scope === 'lesson' && context?.lesson?.id ? { lessonId: context.lesson.id } : {}),
      ...(scope === 'part' && context?.lesson?.partId ? { partId: context.lesson.partId } : {}),
      ...(scope === 'subject' && context?.lesson?.subjectId
        ? { subjectId: context.lesson.subjectId }
        : {}),
    };
    setLoading(true);
    JourneyService.loadStudentMistakes(context?.userId || null, filter)
      .then((list) => {
        if (active) setRecords(list.slice(0, maxItems));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [data?.scope, data?.maxItems, context?.userId, context?.lesson?.id, context?.lesson?.partId, context?.lesson?.subjectId]);

  if (loading) {
    return (
      <div className="p-8 rounded-3xl bg-[#F6FAFB] border border-slate-200 text-center text-sm font-bold text-slate-500">
        جارٍ تحميل أخطائك الشخصية للمراجعة...
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="p-6 rounded-3xl bg-emerald-50/60 border border-emerald-200 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-[#071A3D]">لا توجد أخطاء معلّقة!</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {data?.emptyMessage ||
              'أنت متقن لجميع الأسئلة في هذا النطاق حالياً. يمكنك متابعة رحلتك مباشرة.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const current = records[index];
  const scorePercent = Math.round((resolvedCount / records.length) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
        <span>
          خطأ {index + 1} من {records.length}
        </span>
        <span className="text-[#16958E]">تم إتقان {resolvedCount}</span>
      </div>

      {current.topicTag && (
        <p className="text-[11px] font-bold text-slate-500">
          الموضوع: <span className="text-[#071A3D]">{current.topicTag}</span>
          {current.wrongCount > 1 ? ` • تكرر الخطأ ${current.wrongCount} مرات` : ''}
        </p>
      )}

      <EmbeddedQuestionCard
        question={current.questionSnapshot}
        locked={false}
        onAnswered={(ok) => {
          setAnsweredCurrent(true);
          context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
          if (ok) {
            setResolvedCount((c) => c + 1);
            context?.onResolveMistake?.(current.id);
          }
        }}
      />

      {answeredCurrent && (
        <button
          type="button"
          onClick={() => {
            context?.onEnoMoodChange?.('idle');
            if (index < records.length - 1) {
              setIndex((i) => i + 1);
              setAnsweredCurrent(false);
            } else {
              onComplete({ scorePercent, passed: true });
            }
          }}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {index < records.length - 1 ? 'مراجعة الخطأ التالي' : 'إتمام مراجعة الأخطاء'}
        </button>
      )}
    </div>
  );
};

/* ==================== 7. UNIT REVIEW & 8. LEGENDARY CHALLENGE ==================== */
const TopicBreakdownPanel: React.FC<{
  questions: JourneyEmbeddedQuestion[];
  results: Record<string, boolean>;
}> = ({ questions, results }) => {
  const { strengths, weakTopics } = useMemo(
    () => computeTopicBreakdown(questions, results),
    [questions, results]
  );

  if (strengths.length === 0 && weakTopics.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-right">
      <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
        <p className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4" />
          نقاط القوة
        </p>
        {strengths.length === 0 ? (
          <p className="text-[11px] text-slate-500">لا توجد مواضيع متقنة بنسبة 75%+ بعد.</p>
        ) : (
          strengths.map((s) => (
            <div key={s.topic} className="flex items-center justify-between text-xs font-bold text-emerald-900">
              <span className="truncate">{s.topic}</span>
              <span className="tabular-nums">{s.accuracyPercent}%</span>
            </div>
          ))
        )}
      </div>

      <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
        <p className="text-xs font-extrabold text-amber-800 flex items-center gap-1.5">
          <TrendingDown className="w-4 h-4" />
          مواضيع تحتاج مراجعة
        </p>
        {weakTopics.length === 0 ? (
          <p className="text-[11px] text-emerald-700 font-bold">ممتاز! لا توجد نقاط ضعف واضحة.</p>
        ) : (
          weakTopics.map((w) => (
            <div key={w.topic} className="flex items-center justify-between text-xs font-bold text-amber-900">
              <span className="truncate">{w.topic}</span>
              <span className="tabular-nums">{w.accuracyPercent}%</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const UnitReviewActivity: React.FC<{
  data: JourneyUnitReviewActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, context, onComplete }) => {
  const questions = useMemo(() => {
    const extracted = context?.unitLessons
      ? extractEmbeddedQuestionsFromLessons(context.unitLessons, data?.sourceLessonIds, {
          includeDraftActivities: context?.previewMode,
        })
      : [];
    const extras = Array.isArray(data?.extraItems) ? data.extraItems : [];
    const combined = [...extracted, ...extras];
    const ordered = data?.shuffleQuestions !== false ? shuffleList(combined) : combined;
    const cap = data?.maxQuestions && data.maxQuestions > 0 ? data.maxQuestions : ordered.length;
    return ordered.slice(0, cap);
  }, [data, context?.unitLessons, context?.previewMode]);

  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لم يتم ربط أسئلة من دروس الوحدة في هذه المراجعة بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent = Math.round((correctCount / questions.length) * 100);

  if (finished) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-3xl bg-[#F6FAFB] border border-slate-200 text-center space-y-2">
          <Sparkles className="w-10 h-10 text-[#16958E] mx-auto" />
          <h3 className="text-xl font-extrabold text-[#071A3D]">ملخص مراجعة الوحدة</h3>
          <p className="text-sm font-bold text-slate-600 tabular-nums">
            نتيجتك النهائية: {scorePercent}% ({correctCount} من {questions.length})
          </p>
        </div>

        <TopicBreakdownPanel questions={questions} results={results} />

        <button
          type="button"
          onClick={() => onComplete({ scorePercent, passed: true })}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          حفظ النتيجة والمتابعة
        </button>
      </div>
    );
  }

  const current = questions[index];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
        <span>
          سؤال {index + 1} من {questions.length}
        </span>
        <span className="text-[#16958E]">{current.sourceLessonTitle || 'مراجعة الوحدة'}</span>
      </div>

      <EmbeddedQuestionCard
        question={current}
        locked={false}
        onAnswered={(ok) => {
          setResults((prev) => ({ ...prev, [current.id]: ok }));
          setAnsweredCurrent(true);
          context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
          if (!ok) context?.onRecordMistake?.(current, 'unit_review');
        }}
      />

      {answeredCurrent && (
        <button
          type="button"
          onClick={() => {
            context?.onEnoMoodChange?.('idle');
            if (index < questions.length - 1) {
              setIndex((i) => i + 1);
              setAnsweredCurrent(false);
            } else {
              setFinished(true);
            }
          }}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {index < questions.length - 1 ? 'السؤال التالي' : 'عرض تحليل الأداء'}
        </button>
      )}
    </div>
  );
};

export const LegendaryChallengeActivity: React.FC<{
  data: JourneyLegendaryChallengeActivityData;
  alreadyCompleted: boolean;
  context?: ActivityRuntimeContext;
  onComplete: (payload: ActivityCompletionPayload) => void;
}> = ({ data, alreadyCompleted, context, onComplete }) => {
  const passScore = Math.max(0, Math.min(100, Number(data?.passScorePercent) || 80));
  const maxAttempts = Math.max(1, Math.min(20, Number(data?.maxAttempts) || 3));
  const attemptKey = buildAttemptStorageKey(
    context?.userId || null,
    context?.lesson?.id || 'lesson',
    context?.activityId || 'legendary'
  );

  const [attemptInfo, setAttemptInfo] = useState(() => getLegendaryAttempts(attemptKey));
  const [attemptSeed, setAttemptSeed] = useState(0);

  const questions = useMemo(() => {
    const extracted = context?.unitLessons
      ? extractEmbeddedQuestionsFromLessons(context.unitLessons, data?.sourceLessonIds, {
          includeDraftActivities: context?.previewMode,
        })
      : [];
    const extras = Array.isArray(data?.extraItems) ? data.extraItems : [];
    const combined = [...extracted, ...extras];
    return data?.shuffleQuestions !== false ? shuffleList(combined) : combined;
  }, [data, context?.unitLessons, context?.previewMode, attemptSeed]);

  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const remainingAttempts = Math.max(0, maxAttempts - attemptInfo.attemptsUsed);
  const hasPassedBefore = alreadyCompleted || attemptInfo.passed;

  if (questions.length === 0) {
    return (
      <div className="space-y-4">
        <div className="p-6 rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-300 text-center text-sm text-slate-500">
          لم يتم إعداد أسئلة التحدي النهائي لهذه الوحدة بعد.
        </div>
        <button
          type="button"
          onClick={() => onComplete({ scorePercent: 100, passed: true })}
          className="w-full py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
        >
          متابعة
        </button>
      </div>
    );
  }

  if (remainingAttempts === 0 && !hasPassedBefore && !finished) {
    return (
      <div className="p-6 rounded-3xl bg-rose-50/70 border-2 border-rose-200 text-center space-y-4">
        <Lock className="w-12 h-12 text-rose-500 mx-auto" />
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-[#071A3D]">استُنفدت المحاولات المسموحة</h3>
          <p className="text-xs sm:text-sm text-slate-600">
            استخدمت {attemptInfo.attemptsUsed} من {maxAttempts} محاولات. أعلى نتيجة حققتها:{' '}
            {attemptInfo.bestScore}% (درجة الاجتياز المطلوبة: {passScore}%).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            // Allow graceful admin preview retry only
            if (context?.previewMode) {
              setIndex(0);
              setResults({});
              setAnsweredCurrent(false);
              setAttemptSeed((s) => s + 1);
            }
          }}
          className="px-5 py-2.5 rounded-2xl bg-white border border-slate-300 text-xs font-extrabold text-[#071A3D] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          راجع دروس الوحدة ثم تواصل مع المشرف
        </button>
      </div>
    );
  }

  const correctCount = Object.values(results).filter(Boolean).length;
  const scorePercent = Math.round((correctCount / questions.length) * 100);
  const passed = scorePercent >= passScore;

  if (finished) {
    return (
      <div className="space-y-4">
        <div
          className={`p-6 rounded-3xl border-2 text-center space-y-2 ${
            passed
              ? 'bg-emerald-50 border-emerald-300'
              : 'bg-rose-50 border-rose-200'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-[#071A3D] text-amber-300 mx-auto flex items-center justify-center">
            {passed ? <Award className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8 text-rose-300" />}
          </div>
          <h3 className="text-xl font-extrabold text-[#071A3D]">
            {passed ? 'اجتزت التحدي النهائي للوحدة!' : 'لم تحقق درجة الاجتياز بعد'}
          </h3>
          <p className="text-sm font-bold text-slate-700 tabular-nums">
            نتيجتك: {scorePercent}% ({correctCount}/{questions.length}) • المطلوب: {passScore}%
          </p>
          <p className="text-xs font-bold text-slate-500">
            المحاولات المتبقية: {Math.max(0, maxAttempts - attemptInfo.attemptsUsed)} من {maxAttempts}
          </p>
        </div>

        <TopicBreakdownPanel questions={questions} results={results} />

        {passed || hasPassedBefore ? (
          <button
            type="button"
            onClick={() => onComplete({ scorePercent, passed: true })}
            className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
          >
            إتمام التحدي النهائي وفتح الوحدة التالية
          </button>
        ) : maxAttempts - attemptInfo.attemptsUsed > 0 ? (
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setResults({});
              setAnsweredCurrent(false);
              setFinished(false);
              setAttemptSeed((s) => s + 1);
            }}
            className="w-full py-3.5 rounded-2xl bg-[#071A3D] hover:bg-[#0d285a] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            إعادة التحدي النهائي
          </button>
        ) : (
          <div className="p-3 rounded-2xl bg-slate-100 text-center text-xs font-bold text-slate-600">
            لا توجد محاولات متبقية حالياً.
          </div>
        )}
      </div>
    );
  }

  const current = questions[index];

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-2xl bg-[#071A3D] text-white flex items-center justify-between text-xs font-extrabold">
        <span className="inline-flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-amber-300" />
          التحدي النهائي ({index + 1}/{questions.length})
        </span>
        <span className="text-[#BCEBFF] tabular-nums">
          الاجتياز: {passScore}% • المحاولة {Math.min(maxAttempts, attemptInfo.attemptsUsed + 1)}/{maxAttempts}
        </span>
      </div>

      <EmbeddedQuestionCard
        question={current}
        locked={false}
        onAnswered={(ok) => {
          setResults((prev) => ({ ...prev, [current.id]: ok }));
          setAnsweredCurrent(true);
          context?.onEnoMoodChange?.(ok ? 'correct' : 'incorrect');
          if (!ok) context?.onRecordMistake?.(current, 'legendary_challenge');
        }}
      />

      {answeredCurrent && (
        <button
          type="button"
          onClick={() => {
            context?.onEnoMoodChange?.('idle');
            if (index < questions.length - 1) {
              setIndex((i) => i + 1);
              setAnsweredCurrent(false);
            } else {
              const nextCorrect = Object.values(results).filter(Boolean).length;
              const finalScore = Math.round((nextCorrect / questions.length) * 100);
              const didPass = finalScore >= passScore;
              if (!context?.previewMode) {
                setAttemptInfo(recordLegendaryAttempt(attemptKey, finalScore, didPass));
              }
              setFinished(true);
            }
          }}
          className="w-full py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
        >
          {index < questions.length - 1 ? 'السؤال التالي' : 'إرسال الإجابات وعرض النتيجة'}
        </button>
      )}
    </div>
  );
};
