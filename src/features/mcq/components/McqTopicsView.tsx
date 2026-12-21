import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Check, Layers } from 'lucide-react';
import { McqSubjectMeta } from '../../../types';
import { MCQ_STRINGS } from '../mcqStrings';

interface McqTopicsViewProps {
  subjectName: string;
  subjectMeta: McqSubjectMeta | null;
  selectedTopics: string[];
  onToggleTopic: (topicName: string) => void;
  onSelectAll: (topicNames: string[]) => void;
  onClearAll: () => void;
  onContinue: () => void;
  onBack: () => void;
}

export const McqTopicsView: React.FC<McqTopicsViewProps> = ({
  subjectName,
  subjectMeta,
  selectedTopics,
  onToggleTopic,
  onSelectAll,
  onClearAll,
  onContinue,
  onBack,
}) => {
  const topicEntries = useMemo(() => {
    const rawTopics: McqSubjectMeta['topics'] = subjectMeta?.topics ?? {};
    return Object.entries(rawTopics)
      .filter(([, meta]) => meta?.active !== false)
      .sort(([a], [b]) => a.localeCompare(b));
  }, [subjectMeta]);

  const allTopicNames = useMemo(() => topicEntries.map(([name]) => name), [topicEntries]);
  const allSelected =
    allTopicNames.length > 0 && allTopicNames.every((name) => selectedTopics.includes(name));

  const selectedTotalQuestions = useMemo(() => {
    return selectedTopics.reduce((sum, name) => sum + (subjectMeta?.topics?.[name]?.total || 0), 0);
  }, [selectedTopics, subjectMeta]);

  return (
    <div className="space-y-6 pb-24 sm:pb-6">
      {/* Header */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#BCEBFF]/30 hover:bg-[#BCEBFF]/60 text-[#071A3D] dark:text-[#BCEBFF] font-bold text-xs sm:text-sm transition-colors motion-reduce:transition-none cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{MCQ_STRINGS.backToSubjects}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span
            dir="auto"
            className="px-3 py-1 rounded-full bg-[#071A3D] text-[#BCEBFF] text-xs font-extrabold [unicode-bidi:isolate]"
          >
            {subjectName}
          </span>
          <span className="text-xs font-bold text-[#16958E] dark:text-[#BCEBFF]">
            {MCQ_STRINGS.questionCountLabel(subjectMeta?.total || 0)}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold font-tajawal text-[#071A3D] dark:text-white">
          {MCQ_STRINGS.chooseParts}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {MCQ_STRINGS.choosePartsHint}
        </p>
      </div>

      {/* Bulk select bar */}
      {topicEntries.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[#BCEBFF]/20 dark:bg-white/5 border border-[#BCEBFF]/60 dark:border-[#16958E]/30">
          <span className="text-xs sm:text-sm font-bold text-[#071A3D] dark:text-white px-2">
            {MCQ_STRINGS.selectedPartsCount(selectedTopics.length)}
            {selectedTopics.length > 0 && (
              <span className="text-[#16958E] dark:text-[#BCEBFF] mr-2 font-extrabold tabular-nums">
                ({selectedTotalQuestions} سؤال)
              </span>
            )}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (allSelected ? onClearAll() : onSelectAll(allTopicNames))}
              className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#071A3D] border border-[#16958E]/40 text-[#16958E] dark:text-[#BCEBFF] text-xs font-extrabold hover:bg-[#16958E] hover:text-white transition-colors motion-reduce:transition-none cursor-pointer"
            >
              {allSelected ? MCQ_STRINGS.clearParts : MCQ_STRINGS.selectAllParts}
            </button>
          </div>
        </div>
      )}

      {/* Topics List */}
      {topicEntries.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/30 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#BCEBFF]/30 dark:bg-[#16958E]/20 text-[#16958E] flex items-center justify-center mx-auto">
            <Layers className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-extrabold text-[#071A3D] dark:text-white">
            {MCQ_STRINGS.noTopicsTitle}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-300">
            {MCQ_STRINGS.noTopicsSubtitle}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {topicEntries.map(([topicName, meta]) => {
            const isSelected = selectedTopics.includes(topicName);
            const total = meta?.total || 0;
            return (
              <button
                key={topicName}
                type="button"
                onClick={() => onToggleTopic(topicName)}
                aria-pressed={isSelected}
                className={`text-right w-full min-h-[76px] p-4 rounded-2xl border-2 transition-all motion-reduce:transition-none flex items-center justify-between gap-3 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#16958E] ${
                  isSelected
                    ? 'bg-[#16958E]/10 dark:bg-[#16958E]/25 border-[#16958E] shadow-sm'
                    : 'bg-white dark:bg-[#071A3D] border-[#BCEBFF]/70 dark:border-[#16958E]/25 hover:border-[#16958E]/70'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span
                    className={`w-6 h-6 mt-0.5 rounded-lg flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
                      isSelected
                        ? 'bg-[#16958E] border-[#16958E] text-white'
                        : 'bg-white dark:bg-[#071A3D] border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                  </span>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h2
                      dir="auto"
                      className="text-sm sm:text-base font-extrabold text-[#071A3D] dark:text-white leading-snug break-words [unicode-bidi:isolate]"
                    >
                      {topicName}
                    </h2>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 tabular-nums">
                        سهل: {meta?.easy || 0}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 tabular-nums">
                        متوسط: {meta?.medium || 0}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 tabular-nums">
                        صعب: {meta?.hard || 0}
                      </span>
                    </div>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full bg-[#071A3D]/5 dark:bg-white/10 text-[#071A3D] dark:text-[#BCEBFF] text-xs font-extrabold tabular-nums flex-shrink-0">
                  {total}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Continue CTA (sticky on mobile) */}
      {topicEntries.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-30 p-3 bg-white/95 dark:bg-[#071A3D]/95 backdrop-blur-md border-t border-[#BCEBFF]/70 dark:border-[#16958E]/30 sm:static sm:p-0 sm:bg-transparent sm:dark:bg-transparent sm:border-0 sm:backdrop-blur-none sm:flex sm:justify-end">
          <button
            type="button"
            disabled={selectedTopics.length === 0}
            onClick={onContinue}
            className="w-full sm:w-auto min-h-[52px] px-7 rounded-2xl bg-[#071A3D] hover:bg-[#16958E] disabled:opacity-45 disabled:hover:bg-[#071A3D] text-white font-extrabold text-sm shadow-lg shadow-[#071A3D]/20 inline-flex items-center justify-center gap-2 transition-colors motion-reduce:transition-none cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{MCQ_STRINGS.continueToSetup}</span>
            {selectedTopics.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs tabular-nums">
                {selectedTopics.length}
              </span>
            )}
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
