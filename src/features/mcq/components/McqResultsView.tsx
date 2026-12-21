import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { McqReviewFilter, McqScoreResult } from '../../../types';
import { MCQ_DIFFICULTY_LABELS, MCQ_OPTION_MARKERS, MCQ_STRINGS } from '../mcqStrings';

interface McqResultsViewProps {
  subjectName: string;
  result: McqScoreResult;
  onRetryWrongOnly: () => void;
  onRestartSameQuiz: () => void;
  onBackToSubjects: () => void;
}

export const McqResultsView: React.FC<McqResultsViewProps> = ({
  subjectName,
  result,
  onRetryWrongOnly,
  onRestartSameQuiz,
  onBackToSubjects,
}) => {
  const [filter, setFilter] = useState<McqReviewFilter>('all');

  const filteredItems = useMemo(() => {
    if (filter === 'all') return result.items;
    return result.items.filter((item) => item.status === filter);
  }, [filter, result.items]);

  // Circular SVG gauge values
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, result.percentage)) / 100) * circumference;

  const gaugeColor =
    result.percentage >= 75
      ? '#16958E'
      : result.percentage >= 50
      ? '#d97706'
      : '#e11d48';

  const filterTabs: Array<{ id: McqReviewFilter; label: string; count: number }> = [
    { id: 'all', label: MCQ_STRINGS.filterAll, count: result.total },
    { id: 'wrong', label: MCQ_STRINGS.filterWrong, count: result.wrong },
    { id: 'correct', label: MCQ_STRINGS.filterCorrect, count: result.correct },
    { id: 'unanswered', label: MCQ_STRINGS.filterUnanswered, count: result.unanswered },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToSubjects}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#BCEBFF]/30 hover:bg-[#BCEBFF]/60 text-[#071A3D] dark:text-[#BCEBFF] font-bold text-xs sm:text-sm transition-colors motion-reduce:transition-none cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{MCQ_STRINGS.backToSubjects}</span>
        </button>

        <span
          dir="auto"
          className="px-3 py-1.5 rounded-full bg-[#071A3D] text-[#BCEBFF] text-xs font-extrabold [unicode-bidi:isolate]"
        >
          {subjectName}
        </span>
      </div>

      {/* Score Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/30 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Circular Score Indicator */}
          <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
              <circle
                cx="66"
                cy="66"
                r={radius}
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                className="text-slate-100 dark:text-white/10"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                stroke={gaugeColor}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 motion-reduce:transition-none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold font-mono text-[#071A3D] dark:text-white tabular-nums">
                {result.percentage}%
              </span>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
                {MCQ_STRINGS.scoreLabel}
              </span>
            </div>
          </div>

          {/* Score Breakdown & Encouragement */}
          <div className="flex-1 text-center sm:text-right space-y-3 w-full">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-tajawal text-[#071A3D] dark:text-white">
              {MCQ_STRINGS.resultsTitle}
            </h1>
            <p className="text-sm sm:text-base font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
              {result.messageAr}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-center">
                <div className="text-xl font-extrabold font-mono text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {result.correct}
                </div>
                <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-200">
                  {MCQ_STRINGS.correctLabel}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-center">
                <div className="text-xl font-extrabold font-mono text-rose-700 dark:text-rose-300 tabular-nums">
                  {result.wrong}
                </div>
                <div className="text-[11px] font-bold text-rose-800 dark:text-rose-200">
                  {MCQ_STRINGS.wrongLabel}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-center">
                <div className="text-xl font-extrabold font-mono text-slate-700 dark:text-slate-200 tabular-nums">
                  {result.unanswered}
                </div>
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {MCQ_STRINGS.unansweredLabel}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#BCEBFF]/25 dark:bg-[#16958E]/20 border border-[#BCEBFF]/70 dark:border-[#16958E]/40 text-center">
                <div className="text-xl font-extrabold font-mono text-[#071A3D] dark:text-white tabular-nums">
                  {result.total}
                </div>
                <div className="text-[11px] font-bold text-[#071A3D] dark:text-[#BCEBFF]">
                  {MCQ_STRINGS.totalLabel}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#BCEBFF]/50 dark:border-[#16958E]/25">
          <button
            type="button"
            onClick={onRetryWrongOnly}
            disabled={result.wrong === 0}
            className="min-h-[48px] px-4 rounded-2xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:hover:bg-rose-600 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors motion-reduce:transition-none cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{MCQ_STRINGS.retryWrongOnly}</span>
          </button>

          <button
            type="button"
            onClick={onRestartSameQuiz}
            className="min-h-[48px] px-4 rounded-2xl bg-[#16958E] hover:bg-[#127d77] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{MCQ_STRINGS.restartSameQuiz}</span>
          </button>

          <button
            type="button"
            onClick={onBackToSubjects}
            className="min-h-[48px] px-4 rounded-2xl bg-[#071A3D] hover:bg-[#0e2d63] dark:bg-white/10 dark:hover:bg-white/20 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>{MCQ_STRINGS.backToSubjectsAction}</span>
          </button>
        </div>
      </div>

      {/* Review Filter Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold font-tajawal text-[#071A3D] dark:text-white">
            {MCQ_STRINGS.reviewTitle}
          </h2>

          <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist">
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#071A3D] text-white border-[#071A3D] dark:bg-[#16958E] dark:border-[#16958E]'
                      : 'bg-white dark:bg-[#071A3D] text-slate-600 dark:text-slate-300 border-[#BCEBFF]/70 dark:border-[#16958E]/30 hover:border-[#16958E]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono tabular-nums ${
                      active ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/10'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Review List */}
        {filteredItems.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/70 dark:border-[#16958E]/30 text-center text-sm font-bold text-slate-500 dark:text-slate-300">
            {MCQ_STRINGS.emptyReviewFilter}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item, idx) => {
              const cardBorder =
                item.status === 'correct'
                  ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20'
                  : item.status === 'wrong'
                  ? 'border-rose-200 dark:border-rose-800/60 bg-rose-50/40 dark:bg-rose-950/20'
                  : 'border-slate-200 dark:border-white/15 bg-slate-50/80 dark:bg-white/5';

              return (
                <article
                  key={item.questionId}
                  className={`p-5 sm:p-6 rounded-3xl border space-y-4 ${cardBorder}`}
                >
                  {/* Status row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {item.status === 'correct' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{MCQ_STRINGS.statusCorrect}</span>
                        </span>
                      )}
                      {item.status === 'wrong' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 text-xs font-extrabold">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{MCQ_STRINGS.statusWrong}</span>
                        </span>
                      )}
                      {item.status === 'unanswered' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-200 dark:bg-white/15 text-slate-700 dark:text-slate-200 text-xs font-extrabold">
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>{MCQ_STRINGS.statusUnanswered}</span>
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {MCQ_DIFFICULTY_LABELS[item.difficulty]}
                      </span>
                    </div>

                    <span
                      dir="auto"
                      className="text-[11px] font-bold text-slate-500 dark:text-slate-400 [unicode-bidi:isolate]"
                    >
                      #{idx + 1} · {item.topic}
                    </span>
                  </div>

                  {/* Question text */}
                  <h3
                    dir="auto"
                    className="text-sm sm:text-base font-extrabold text-[#071A3D] dark:text-white leading-relaxed break-words [unicode-bidi:isolate]"
                  >
                    {item.question}
                  </h3>

                  {/* Student Answer vs Correct Answer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div
                      className={`p-3.5 rounded-2xl border text-xs sm:text-sm space-y-1 ${
                        item.status === 'correct'
                          ? 'bg-emerald-100/70 dark:bg-emerald-900/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                          : item.status === 'wrong'
                          ? 'bg-rose-100/80 dark:bg-rose-900/40 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-100'
                          : 'bg-white dark:bg-[#071A3D]/60 border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-[11px] font-extrabold opacity-80">
                        {MCQ_STRINGS.yourAnswer}
                      </div>
                      <div dir="auto" className="font-bold break-words [unicode-bidi:isolate]">
                        {item.selectedIndex !== null
                          ? `${MCQ_OPTION_MARKERS[item.selectedIndex]}. ${item.options[item.selectedIndex]}`
                          : MCQ_STRINGS.notAnsweredText}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl border bg-emerald-100/70 dark:bg-emerald-900/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 text-xs sm:text-sm space-y-1">
                      <div className="text-[11px] font-extrabold opacity-80">
                        {MCQ_STRINGS.correctAnswer}
                      </div>
                      <div dir="auto" className="font-bold break-words [unicode-bidi:isolate]">
                        {MCQ_OPTION_MARKERS[item.correctIndex]}. {item.options[item.correctIndex]}
                      </div>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/70 dark:border-[#16958E]/30 space-y-1">
                    <div className="text-[11px] font-extrabold text-[#16958E] dark:text-[#BCEBFF]">
                      {MCQ_STRINGS.explanation}
                    </div>
                    <p
                      dir="auto"
                      className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed break-words [unicode-bidi:isolate]"
                    >
                      {item.explanation}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
