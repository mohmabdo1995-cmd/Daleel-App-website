import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Keyboard,
} from 'lucide-react';
import { McqAttemptQuestion } from '../../../types';
import { Modal } from '../../../components/common/Modal';
import { MCQ_OPTION_MARKERS, MCQ_STRINGS } from '../mcqStrings';

interface McqQuizViewProps {
  subjectName: string;
  attempt: McqAttemptQuestion[];
  currentIndex: number;
  selectedAnswers: Record<string, number | undefined>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onChangeIndex: (index: number) => void;
  onSubmit: () => void;
  onBackToSetup: () => void;
}

/**
 * Exam-style single-question-per-screen MCQ interface.
 * Strictly reveals NO correct/wrong feedback and NEVER displays `evidence` or `slide`.
 */
export const McqQuizView: React.FC<McqQuizViewProps> = ({
  subjectName,
  attempt,
  currentIndex,
  selectedAnswers,
  onSelectAnswer,
  onChangeIndex,
  onSubmit,
  onBackToSetup,
}) => {
  const [showUnansweredModal, setShowUnansweredModal] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);

  const total = attempt.length;
  const current = attempt[currentIndex];
  const answeredCount = attempt.reduce(
    (sum, item) => (typeof selectedAnswers[item.question.id] === 'number' ? sum + 1 : sum),
    0
  );
  const unansweredCount = total - answeredCount;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === total - 1;
  const progressPercent = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;

  // Desktop keyboard shortcuts: 1-4 to pick option, ArrowLeft (next in RTL), ArrowRight (prev in RTL)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (showUnansweredModal || showExitConfirmModal || !current) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (event.key >= '1' && event.key <= '4') {
        const optionIdx = Number(event.key) - 1;
        if (optionIdx >= 0 && optionIdx < current.shuffledOptions.length) {
          event.preventDefault();
          onSelectAnswer(current.question.id, optionIdx);
        }
        return;
      }

      // RTL directional navigation: ArrowLeft advances forward, ArrowRight goes back
      if (event.key === 'ArrowLeft' && !isLast) {
        event.preventDefault();
        onChangeIndex(currentIndex + 1);
      } else if (event.key === 'ArrowRight' && !isFirst) {
        event.preventDefault();
        onChangeIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    current,
    currentIndex,
    isFirst,
    isLast,
    onChangeIndex,
    onSelectAnswer,
    showExitConfirmModal,
    showUnansweredModal,
  ]);

  if (!current) {
    return null;
  }

  const selectedOption = selectedAnswers[current.question.id];

  const handleRequestSubmit = () => {
    if (unansweredCount > 0) {
      setShowUnansweredModal(true);
      return;
    }
    onSubmit();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowExitConfirmModal(true)}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl bg-[#BCEBFF]/30 hover:bg-[#BCEBFF]/60 text-[#071A3D] dark:text-[#BCEBFF] font-bold text-xs sm:text-sm transition-colors motion-reduce:transition-none cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{MCQ_STRINGS.backToSetup}</span>
        </button>

        <span
          dir="auto"
          className="px-3 py-1.5 rounded-full bg-[#071A3D] text-[#BCEBFF] text-xs font-extrabold truncate max-w-[190px] [unicode-bidi:isolate]"
        >
          {subjectName}
        </span>
      </div>

      {/* Progress Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/30 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
          <span className="text-[#071A3D] dark:text-white tabular-nums">
            {MCQ_STRINGS.questionCounter(currentIndex + 1, total)}
          </span>
          <span className="text-[#16958E] dark:text-[#BCEBFF] tabular-nums">
            {MCQ_STRINGS.answeredCount(answeredCount, total)}
          </span>
        </div>
        <div
          className="w-full h-2.5 rounded-full bg-[#BCEBFF]/35 dark:bg-white/10 overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[#16958E] transition-all duration-300 motion-reduce:transition-none"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/30 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span
            dir="auto"
            className="px-2.5 py-1 rounded-lg bg-[#BCEBFF]/25 dark:bg-white/10 text-[#071A3D] dark:text-[#BCEBFF] text-[11px] font-bold [unicode-bidi:isolate]"
          >
            {current.question.topic}
          </span>
          <span className="text-[11px] font-bold text-slate-400 font-mono uppercase">
            #{currentIndex + 1}
          </span>
        </div>

        {/* Question text — bidi isolated so English medical questions render cleanly inside RTL */}
        <h2
          dir="auto"
          className="text-base sm:text-xl font-bold text-[#071A3D] dark:text-white leading-relaxed break-words [unicode-bidi:isolate]"
        >
          {current.question.question}
        </h2>

        {/* Answer Options */}
        <div className="space-y-3" role="radiogroup" aria-label={current.question.question}>
          {current.shuffledOptions.map((optionText, optionIndex) => {
            const isSelected = selectedOption === optionIndex;
            const marker = MCQ_OPTION_MARKERS[optionIndex];

            return (
              <button
                key={optionIndex}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectAnswer(current.question.id, optionIndex)}
                className={`w-full min-h-[56px] p-3.5 sm:p-4 rounded-2xl border-2 text-start flex items-center gap-3.5 transition-all motion-reduce:transition-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#16958E] ${
                  isSelected
                    ? 'border-[#16958E] bg-[#16958E]/10 dark:bg-[#16958E]/25 text-[#071A3D] dark:text-white shadow-sm'
                    : 'border-[#BCEBFF]/70 dark:border-white/15 bg-slate-50/70 dark:bg-white/5 text-[#071A3D] dark:text-slate-100 hover:border-[#16958E]/60 hover:bg-[#BCEBFF]/15 dark:hover:bg-white/10'
                }`}
              >
                <span
                  dir="ltr"
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-mono font-extrabold text-sm transition-colors ${
                    isSelected
                      ? 'bg-[#16958E] text-white'
                      : 'bg-white dark:bg-[#071A3D] border border-slate-300 dark:border-slate-600 text-[#071A3D] dark:text-[#BCEBFF]'
                  }`}
                >
                  {marker}
                </span>

                <span
                  dir="auto"
                  className="flex-1 min-w-0 text-sm sm:text-base font-semibold leading-snug break-words [unicode-bidi:isolate]"
                >
                  {optionText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Navigation Controls */}
        <div className="pt-3 border-t border-[#BCEBFF]/50 dark:border-[#16958E]/25 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onChangeIndex(currentIndex - 1)}
            disabled={isFirst}
            className="min-h-[48px] px-4 sm:px-5 rounded-2xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 disabled:opacity-40 text-[#071A3D] dark:text-white text-sm font-bold inline-flex items-center gap-2 transition-colors motion-reduce:transition-none cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowRight className="w-4 h-4" />
            <span>{MCQ_STRINGS.previous}</span>
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={handleRequestSubmit}
              className="min-h-[48px] px-5 sm:px-6 rounded-2xl bg-[#16958E] hover:bg-[#127d77] text-white text-sm font-extrabold shadow-md inline-flex items-center gap-2 transition-colors motion-reduce:transition-none cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{MCQ_STRINGS.submitQuiz}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChangeIndex(currentIndex + 1)}
              className="min-h-[48px] px-5 sm:px-6 rounded-2xl bg-[#071A3D] hover:bg-[#16958E] text-white text-sm font-extrabold shadow-md inline-flex items-center gap-2 transition-colors motion-reduce:transition-none cursor-pointer"
            >
              <span>{MCQ_STRINGS.next}</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Question Number Strip */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/70 dark:border-[#16958E]/30 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-300">
          <span>{MCQ_STRINGS.questionStripLabel}</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#16958E]" />
              <span>مجاب</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-white/20" />
              <span>غير مجاب</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {attempt.map((item, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = typeof selectedAnswers[item.question.id] === 'number';
            return (
              <button
                key={item.question.id}
                type="button"
                onClick={() => onChangeIndex(idx)}
                aria-label={`سؤال ${idx + 1}${isAnswered ? ' (مجاب)' : ' (بدون إجابة)'}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`min-w-[44px] h-11 rounded-xl font-mono text-xs font-extrabold flex-shrink-0 border-2 transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#16958E] ${
                  isCurrent
                    ? 'bg-[#071A3D] text-white border-[#071A3D] dark:bg-[#BCEBFF] dark:text-[#071A3D] dark:border-[#BCEBFF]'
                    : isAnswered
                    ? 'bg-[#16958E]/15 text-[#0f746e] dark:text-[#BCEBFF] border-[#16958E]/50'
                    : 'bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-300 border-slate-200 dark:border-white/15'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
          <Keyboard className="w-3.5 h-3.5" />
          <span>{MCQ_STRINGS.keyboardHint}</span>
        </div>
      </div>

      {/* Unanswered Confirmation Modal */}
      <Modal
        isOpen={showUnansweredModal}
        onClose={() => setShowUnansweredModal(false)}
        maxWidth="md"
        title={MCQ_STRINGS.unansweredModalTitle}
        icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowUnansweredModal(false)}
              className="min-h-[44px] px-4 rounded-xl bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold cursor-pointer"
            >
              {MCQ_STRINGS.reviewBeforeSubmit}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowUnansweredModal(false);
                onSubmit();
              }}
              className="min-h-[44px] px-5 rounded-xl bg-[#16958E] hover:bg-[#127d77] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              {MCQ_STRINGS.submitAnyway}
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-700 leading-relaxed font-semibold">
          {MCQ_STRINGS.unansweredModalBody(unansweredCount)}
        </p>
      </Modal>

      {/* Back to setup confirmation modal */}
      <Modal
        isOpen={showExitConfirmModal}
        onClose={() => setShowExitConfirmModal(false)}
        maxWidth="md"
        title={MCQ_STRINGS.exitQuizConfirmTitle}
        icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowExitConfirmModal(false)}
              className="min-h-[44px] px-4 rounded-xl bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold cursor-pointer"
            >
              {MCQ_STRINGS.stayInQuiz}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowExitConfirmModal(false);
                onBackToSetup();
              }}
              className="min-h-[44px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              {MCQ_STRINGS.exitQuizConfirmAction}
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-700 leading-relaxed font-semibold">
          {MCQ_STRINGS.exitQuizConfirmBody}
        </p>
      </Modal>
    </div>
  );
};
