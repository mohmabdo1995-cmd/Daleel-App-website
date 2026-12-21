import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Info,
  Loader2,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { McqDifficultyFilter } from '../../../types';
import { MCQ_STRINGS } from '../mcqStrings';

export type McqCountPreset = 10 | 20 | 30 | 'all';

interface McqSetupViewProps {
  subjectName: string;
  selectedTopics: string[];
  questionCountPreset: McqCountPreset;
  difficulty: McqDifficultyFilter;
  availableCount: number;
  isStarting: boolean;
  startError: string | null;
  onSelectCountPreset: (preset: McqCountPreset) => void;
  onSelectDifficulty: (difficulty: McqDifficultyFilter) => void;
  onStartQuiz: () => void;
  onBack: () => void;
}

const COUNT_CHIPS: Array<{ value: McqCountPreset; label: string }> = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 30, label: '30' },
  { value: 'all', label: MCQ_STRINGS.allAvailableChip },
];

const DIFFICULTY_CHIPS: Array<{ value: McqDifficultyFilter; label: string; activeTone: string }> = [
  { value: 'all', label: MCQ_STRINGS.difficultyAll, activeTone: 'bg-[#071A3D] text-white border-[#071A3D] dark:bg-[#16958E] dark:border-[#16958E]' },
  { value: 'easy', label: MCQ_STRINGS.difficultyEasy, activeTone: 'bg-emerald-600 text-white border-emerald-600' },
  { value: 'medium', label: MCQ_STRINGS.difficultyMedium, activeTone: 'bg-amber-600 text-white border-amber-600' },
  { value: 'hard', label: MCQ_STRINGS.difficultyHard, activeTone: 'bg-rose-600 text-white border-rose-600' },
];

export const McqSetupView: React.FC<McqSetupViewProps> = ({
  subjectName,
  selectedTopics,
  questionCountPreset,
  difficulty,
  availableCount,
  isStarting,
  startError,
  onSelectCountPreset,
  onSelectDifficulty,
  onStartQuiz,
  onBack,
}) => {
  const effectiveCount =
    availableCount === 0
      ? 0
      : questionCountPreset === 'all'
      ? availableCount
      : Math.min(questionCountPreset, availableCount);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#BCEBFF]/30 hover:bg-[#BCEBFF]/60 text-[#071A3D] dark:text-[#BCEBFF] font-bold text-xs sm:text-sm transition-colors motion-reduce:transition-none cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{MCQ_STRINGS.backToTopics}</span>
        </button>

        <div className="flex items-center gap-2 text-[#16958E] dark:text-[#BCEBFF] text-xs font-bold pt-1">
          <SlidersHorizontal className="w-4 h-4" />
          <span dir="auto" className="[unicode-bidi:isolate]">{subjectName}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold font-tajawal text-[#071A3D] dark:text-white">
          {MCQ_STRINGS.setupTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {MCQ_STRINGS.setupSubtitle}
        </p>
      </div>

      {/* Selected topics summary */}
      <div className="p-4 rounded-2xl bg-[#BCEBFF]/15 dark:bg-white/5 border border-[#BCEBFF]/60 dark:border-[#16958E]/30 space-y-2">
        <div className="text-xs font-bold text-[#071A3D] dark:text-[#BCEBFF]">
          {MCQ_STRINGS.selectedTopicsSummary} ({selectedTopics.length})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {selectedTopics.map((topic) => (
            <span
              key={topic}
              dir="auto"
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071A3D] border border-[#16958E]/25 text-xs font-bold text-[#071A3D] dark:text-slate-200 [unicode-bidi:isolate]"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Config Card */}
      <div className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/30 shadow-sm space-y-6">
        {/* Live availability counter */}
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
            availableCount > 0
              ? 'bg-[#16958E]/10 dark:bg-[#16958E]/20 border-[#16958E]/35 text-[#071A3D] dark:text-white'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-200'
          }`}
          aria-live="polite"
        >
          <span className="text-sm font-extrabold">
            {MCQ_STRINGS.availableQuestions(availableCount)}
          </span>
          {availableCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-[#071A3D] text-[#BCEBFF] text-xs font-mono font-bold tabular-nums">
              سيبدأ بـ {effectiveCount} سؤال
            </span>
          )}
        </div>

        {/* Difficulty Chips */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#071A3D] dark:text-white">
            {MCQ_STRINGS.difficultyTitle}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DIFFICULTY_CHIPS.map((chip) => {
              const active = difficulty === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectDifficulty(chip.value)}
                  className={`min-h-[48px] px-3 rounded-2xl border-2 text-sm font-extrabold transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#16958E] ${
                    active
                      ? chip.activeTone
                      : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:border-[#16958E]/60'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Count Chips */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#071A3D] dark:text-white">
            {MCQ_STRINGS.questionCountTitle}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {COUNT_CHIPS.map((chip) => {
              const active = questionCountPreset === chip.value;
              return (
                <button
                  key={String(chip.value)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectCountPreset(chip.value)}
                  className={`min-h-[48px] px-3 rounded-2xl border-2 text-sm font-extrabold transition-colors motion-reduce:transition-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#16958E] ${
                    active
                      ? 'bg-[#16958E] text-white border-[#16958E] shadow-sm'
                      : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:border-[#16958E]/60'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* No matching warning */}
        {availableCount === 0 && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2.5 text-amber-900 dark:text-amber-200 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">{MCQ_STRINGS.noMatchingDifficultyTitle}</p>
              <p className="opacity-90 mt-0.5">{MCQ_STRINGS.noMatchingDifficultySubtitle}</p>
            </div>
          </div>
        )}

        {/* Fetch error */}
        {startError && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 flex items-start gap-2.5 text-rose-800 dark:text-rose-200 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="font-bold">{startError}</p>
          </div>
        )}

        {/* Exam rule note */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <Info className="w-4 h-4 text-[#16958E] flex-shrink-0 mt-0.5" />
          <span>{MCQ_STRINGS.examNote}</span>
        </div>

        {/* Start Button */}
        <button
          type="button"
          onClick={onStartQuiz}
          disabled={availableCount === 0 || isStarting}
          className="w-full min-h-[54px] px-6 rounded-2xl bg-[#071A3D] hover:bg-[#16958E] disabled:opacity-45 disabled:hover:bg-[#071A3D] text-white font-extrabold text-base shadow-lg shadow-[#071A3D]/20 inline-flex items-center justify-center gap-2.5 transition-colors motion-reduce:transition-none cursor-pointer disabled:cursor-not-allowed"
        >
          {isStarting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin motion-reduce:animate-none" />
              <span>{MCQ_STRINGS.startingQuiz}</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>{MCQ_STRINGS.startQuiz}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
