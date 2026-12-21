import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  RefreshCw,
  Search,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { McqMetaIndex } from '../../../types';
import { sortSubjectNames } from '../mcqEngine';
import { MCQ_STRINGS } from '../mcqStrings';

interface McqSubjectsViewProps {
  meta: McqMetaIndex | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectSubject: (subjectName: string) => void;
  onBack: () => void;
}

export const McqSubjectsView: React.FC<McqSubjectsViewProps> = ({
  meta,
  loading,
  error,
  onRetry,
  onSelectSubject,
  onBack,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const activeSubjects = useMemo(() => {
    if (!meta?.subjects) return [];
    return sortSubjectNames(meta.subjects).filter((name) => meta.subjects[name]?.active !== false);
  }, [meta]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeSubjects;
    return activeSubjects.filter((name) => name.toLowerCase().includes(q));
  }, [activeSubjects, searchQuery]);

  const totalQuestionsAcrossAll = useMemo(() => {
    if (!meta?.subjects) return 0;
    return activeSubjects.reduce((sum, name) => sum + (meta.subjects[name]?.total || 0), 0);
  }, [activeSubjects, meta]);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#BCEBFF]/30 hover:bg-[#BCEBFF]/60 text-[#071A3D] dark:text-[#BCEBFF] font-bold text-xs sm:text-sm transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>{MCQ_STRINGS.backToHome}</span>
          </button>

          <div className="flex items-center gap-2 text-[#16958E] dark:text-[#BCEBFF] text-xs font-bold pt-1">
            <ClipboardCheck className="w-4 h-4" />
            <span dir="ltr" className="[unicode-bidi:isolate]">{MCQ_STRINGS.sectionBadge}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold font-tajawal text-[#071A3D] dark:text-white">
            {MCQ_STRINGS.sectionTitle} — {MCQ_STRINGS.chooseSubject}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed max-w-2xl">
            {MCQ_STRINGS.chooseSubjectHint}
          </p>
        </div>

        {/* Summary pill */}
        {!loading && !error && activeSubjects.length > 0 && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#071A3D] text-white shadow-sm self-start sm:self-end flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#16958E] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg font-extrabold font-mono leading-none tabular-nums">
                {totalQuestionsAcrossAll}
              </div>
              <div className="text-[11px] text-[#BCEBFF] font-bold mt-1">
                إجمالي الأسئلة المتاحة
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search */}
      {!loading && !error && activeSubjects.length > 0 && (
        <div className="relative w-full sm:max-w-md">
          <Search className="w-5 h-5 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={MCQ_STRINGS.searchSubjectsPlaceholder}
            aria-label={MCQ_STRINGS.searchSubjectsPlaceholder}
            dir="auto"
            className="w-full min-h-[48px] pr-11 pl-4 py-2.5 rounded-2xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/40 text-[#071A3D] dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#16958E] [unicode-bidi:isolate]"
          />
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4" role="status" aria-label={MCQ_STRINGS.loadingSubjects}>
          <p className="text-xs font-bold text-[#16958E] dark:text-[#BCEBFF]">
            {MCQ_STRINGS.loadingSubjects}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 rounded-3xl bg-slate-100 dark:bg-white/5 border border-[#BCEBFF]/40 dark:border-[#16958E]/20 animate-pulse motion-reduce:animate-none p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-white/10" />
                  <div className="w-20 h-6 rounded-full bg-slate-200 dark:bg-white/10" />
                </div>
                <div className="space-y-2">
                  <div className="w-2/3 h-5 rounded-lg bg-slate-200 dark:bg-white/10" />
                  <div className="w-1/2 h-3.5 rounded-lg bg-slate-200 dark:bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="p-6 sm:p-8 rounded-3xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#071A3D] dark:text-white">
            {MCQ_STRINGS.networkErrorTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {error || MCQ_STRINGS.networkErrorSubtitle}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl bg-[#071A3D] hover:bg-[#16958E] text-white font-bold text-sm transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{MCQ_STRINGS.retryButton}</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && activeSubjects.length === 0 && (
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/30 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#BCEBFF]/30 dark:bg-[#16958E]/20 text-[#16958E] flex items-center justify-center mx-auto">
            <BookOpen className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-extrabold text-[#071A3D] dark:text-white">
            {MCQ_STRINGS.noSubjectsTitle}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-300 max-w-md mx-auto">
            {MCQ_STRINGS.noSubjectsSubtitle}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-2xl bg-[#16958E] hover:bg-[#127d77] text-white font-bold text-sm transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{MCQ_STRINGS.retryButton}</span>
          </button>
        </div>
      )}

      {/* Subject Cards Grid */}
      {!loading && !error && filteredSubjects.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSubjects.map((subjectName, idx) => {
            const subjectMeta = meta?.subjects[subjectName];
            const totalQuestions = subjectMeta?.total || 0;
            const topicValues = Object.values(subjectMeta?.topics ?? {}) as Array<{ active?: boolean }>;
            const activeTopicCount = topicValues.filter((t) => t?.active !== false).length;
            const isNavyAccent = idx % 2 === 0;

            return (
              <button
                key={subjectName}
                type="button"
                onClick={() => onSelectSubject(subjectName)}
                aria-label={`${subjectName} - ${MCQ_STRINGS.questionCountLabel(totalQuestions)}`}
                className="group text-right w-full min-h-[128px] p-5 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/80 dark:border-[#16958E]/30 hover:border-[#16958E] dark:hover:border-[#BCEBFF] shadow-sm hover:shadow-md transition-all motion-reduce:transition-none flex flex-col justify-between gap-4 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#16958E]"
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 font-mono font-extrabold text-sm shadow-sm ${
                      isNavyAccent
                        ? 'bg-[#071A3D] text-[#BCEBFF] dark:bg-[#16958E] dark:text-white'
                        : 'bg-[#16958E] text-white'
                    }`}
                  >
                    <span dir="ltr" className="[unicode-bidi:isolate]">
                      {subjectName.slice(0, 2).toUpperCase()}
                    </span>
                  </div>

                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold tabular-nums ${
                      totalQuestions > 0
                        ? 'bg-[#16958E]/12 dark:bg-[#16958E]/25 text-[#0f746e] dark:text-[#BCEBFF] border border-[#16958E]/25'
                        : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    {MCQ_STRINGS.questionCountLabel(totalQuestions)}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <h2
                      dir="auto"
                      className="text-lg font-extrabold font-tajawal text-[#071A3D] dark:text-white group-hover:text-[#16958E] dark:group-hover:text-[#BCEBFF] transition-colors truncate [unicode-bidi:isolate]"
                    >
                      {subjectName}
                    </h2>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
                      <Layers className="w-3.5 h-3.5 text-[#16958E]" />
                      <span>{MCQ_STRINGS.topicCountLabel(activeTopicCount)}</span>
                    </div>
                  </div>

                  <ArrowLeft className="w-5 h-5 text-[#16958E] dark:text-[#BCEBFF] group-hover:-translate-x-1 transition-transform motion-reduce:transition-none flex-shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Search returned no results */}
      {!loading && !error && activeSubjects.length > 0 && filteredSubjects.length === 0 && (
        <div className="p-8 rounded-3xl bg-white dark:bg-[#071A3D] border border-[#BCEBFF]/70 dark:border-[#16958E]/30 text-center space-y-2">
          <p className="text-sm font-bold text-[#071A3D] dark:text-white">
            لا توجد مادة مطابقة لبحثك «{searchQuery}»
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-xs font-bold text-[#16958E] dark:text-[#BCEBFF] hover:underline cursor-pointer min-h-[44px] px-4"
          >
            مسح البحث
          </button>
        </div>
      )}
    </div>
  );
};
