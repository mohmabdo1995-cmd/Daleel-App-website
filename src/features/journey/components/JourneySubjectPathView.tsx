import React from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  Clock,
  Layers,
  Lock,
  Play,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { JourneyLesson, JourneySubjectPathView as JourneySubjectPathViewData } from '../../../types/journey';
import { JOURNEY_STRINGS } from '../journeyStrings';

interface JourneySubjectPathViewProps {
  pathView: JourneySubjectPathViewData;
  loading: boolean;
  onBack: () => void;
  onOpenLesson: (lesson: JourneyLesson) => void;
  lockedToast?: string | null;
}

/**
 * Horizontal zigzag offsets in pixels (desktop/mobile friendly) creating
 * a playful Duolingo-inspired winding vertical learning trail.
 */
function getZigzagOffset(index: number): number {
  const pattern = [0, 52, 74, 34, -22, -68, -46, 8];
  return pattern[index % pattern.length];
}

export const JourneySubjectPathView: React.FC<JourneySubjectPathViewProps> = ({
  pathView,
  loading,
  onBack,
  onOpenLesson,
  lockedToast,
}) => {
  const { subject, parts, totalLessons, completedLessons, completionPercent, earnedXp, nextLesson } =
    pathView;

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6FAFB] text-[#071A3D] pb-28">
      {/* Light Subject Header */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 z-20 backdrop-blur bg-white/95">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#071A3D]/80 hover:text-[#16958E] transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                <ChevronLeft className="w-4 h-4 rotate-180" />
              </span>
              <span className="hidden sm:inline">{JOURNEY_STRINGS.backToJourney}</span>
            </button>

            <div className="flex items-center gap-2 text-xs font-extrabold">
              <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 inline-flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-current" />
                {earnedXp} XP
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#BCEBFF]/45 border border-[#16958E]/20 text-[#071A3D]">
                {completionPercent}%
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold text-[#16958E]" dir="ltr">
                {subject.nameEn}
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#071A3D]">
                {subject.nameAr}
              </h1>
              {subject.description && (
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  {subject.description}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 text-[11px] font-bold text-slate-600 shrink-0">
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-[#16958E]" />
                {parts.length} وحدات
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-[#16958E]" />
                {completedLessons}/{totalLessons} دروس
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#16958E] to-[#0ea5a0] transition-all duration-500"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Locked feedback banner */}
      {lockedToast && (
        <div className="max-w-2xl mx-auto px-4 pt-4">
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-bold flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{lockedToast}</span>
          </div>
        </div>
      )}

      {/* Learning Path Body */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-7 space-y-12">
        {loading ? (
          <div className="flex flex-col items-center gap-6 py-12">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="w-20 h-20 rounded-full bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : parts.length === 0 ? (
          <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-10 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#BCEBFF]/45 text-[#16958E] flex items-center justify-center mb-3">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-extrabold text-[#071A3D]">
              {JOURNEY_STRINGS.emptyPathTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
              {JOURNEY_STRINGS.emptyPathDesc}
            </p>
          </div>
        ) : (
          parts.map((partView, partIndex) => {
            const { part, unlocked, completed, completedLessonsCount, totalLessonsCount, nodes } =
              partView;

            return (
              <section key={part.id} className="relative">
                {/* Part Banner Header */}
                <div
                  className={`rounded-3xl p-4 sm:p-5 border-2 transition-all mb-8 ${
                    completed
                      ? 'bg-gradient-to-l from-[#16958E] to-[#0f7670] border-[#0f6d68] text-white shadow-[0_5px_0_#0b5854]'
                      : unlocked
                      ? 'bg-[#071A3D] border-[#041024] text-white shadow-[0_5px_0_#041024]'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center flex-wrap gap-2 mb-1">
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            completed
                              ? 'bg-white/20 text-white'
                              : unlocked
                              ? 'bg-[#BCEBFF]/20 text-[#BCEBFF]'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          الوحدة {partIndex + 1}
                        </span>
                        {completed && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white text-[#16958E] inline-flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            {JOURNEY_STRINGS.unitCompletedLabel}
                          </span>
                        )}
                        {!unlocked && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            {JOURNEY_STRINGS.lockedLabel}
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg sm:text-xl font-extrabold leading-snug">
                        {part.titleAr}
                      </h2>
                      {part.description && (
                        <p
                          className={`text-xs mt-1 leading-relaxed ${
                            completed || unlocked ? 'text-white/80' : 'text-slate-500'
                          }`}
                        >
                          {part.description}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-center">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
                          completed
                            ? 'bg-white/20 text-white'
                            : unlocked
                            ? 'bg-amber-400/20 text-amber-200'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        <Zap className="w-3 h-3 fill-current" />+{part.xpBonus} XP
                      </span>
                      <p
                        className={`text-[11px] font-bold mt-1.5 ${
                          completed || unlocked ? 'text-white/80' : 'text-slate-500'
                        }`}
                      >
                        {completedLessonsCount}/{totalLessonsCount}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Vertical Zigzagging Node Trail */}
                {nodes.length === 0 ? (
                  <div className="text-center py-6 rounded-2xl bg-white border border-dashed border-slate-200 text-xs text-slate-500">
                    لا توجد دروس منشورة داخل هذه الوحدة بعد.
                  </div>
                ) : (
                  <div className="relative flex flex-col items-center">
                    {nodes.map((node, nodeIdx) => {
                      const offset = getZigzagOffset(nodeIdx);
                      const prevOffset = nodeIdx > 0 ? getZigzagOffset(nodeIdx - 1) : offset;
                      const isCompleted = node.state === 'completed';
                      const isCurrent = node.state === 'current';
                      const isLocked = node.state === 'locked';
                      const isFinal = node.lesson.isFinalChallenge;
                      const isNextSpotlight = nextLesson?.id === node.lesson.id;

                      return (
                        <div key={node.lesson.id} className="relative w-full flex flex-col items-center">
                          {/* Curved SVG connector from previous node */}
                          {nodeIdx > 0 && (
                            <svg
                              width="220"
                              height="52"
                              viewBox="-110 0 220 52"
                              className="overflow-visible -my-1 pointer-events-none"
                              aria-hidden="true"
                            >
                              <path
                                d={`M ${prevOffset} 0 C ${prevOffset} 26, ${offset} 26, ${offset} 52`}
                                fill="none"
                                stroke={isCompleted || isCurrent ? '#16958E' : '#CBD5E1'}
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={isLocked ? '8 8' : undefined}
                                opacity={isLocked ? 0.65 : 0.85}
                              />
                            </svg>
                          )}

                          {/* Node Wrapper shifted horizontally */}
                          <div
                            className="relative flex flex-col items-center group"
                            style={{ transform: `translateX(${offset}px)` }}
                          >
                            {/* Spotlight floating label for the next active lesson */}
                            {isNextSpotlight && (
                              <div className="mb-2 px-3 py-1 rounded-full bg-white border-2 border-[#16958E] text-[#16958E] text-[11px] font-extrabold shadow-sm animate-bounce">
                                {JOURNEY_STRINGS.startLearning}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => onOpenLesson(node.lesson)}
                              aria-disabled={isLocked}
                              className={`relative flex items-center justify-center transition-all cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#BCEBFF] ${
                                isFinal ? 'w-22 h-22 rounded-[26px]' : 'w-20 h-20 rounded-full'
                              } ${
                                isCompleted
                                  ? 'bg-[#16958E] text-white border-4 border-[#BCEBFF] shadow-[0_6px_0_#0f6d68] hover:translate-y-[1px] hover:shadow-[0_5px_0_#0f6d68]'
                                  : isCurrent
                                  ? 'bg-white text-[#071A3D] border-4 border-[#16958E] shadow-[0_6px_0_#16958E] ring-8 ring-[#BCEBFF]/40 hover:scale-105'
                                  : 'bg-slate-200 text-slate-400 border-4 border-slate-300 shadow-[0_5px_0_#cbd5e1] cursor-not-allowed'
                              }`}
                            >
                              {isFinal ? (
                                isLocked ? (
                                  <Lock className="w-7 h-7" />
                                ) : (
                                  <Trophy
                                    className={`w-8 h-8 ${
                                      isCompleted ? 'text-amber-200 fill-amber-200' : 'text-amber-500'
                                    }`}
                                  />
                                )
                              ) : isCompleted ? (
                                <Check className="w-8 h-8 stroke-[3]" />
                              ) : isCurrent ? (
                                <Play className="w-7 h-7 text-[#16958E] fill-[#16958E] mr-0.5" />
                              ) : (
                                <Lock className="w-6 h-6" />
                              )}

                              {/* Small XP badge corner */}
                              <span
                                className={`absolute -bottom-2.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold border whitespace-nowrap ${
                                  isCompleted
                                    ? 'bg-white text-[#16958E] border-[#16958E]/30'
                                    : isCurrent
                                    ? 'bg-[#071A3D] text-white border-[#071A3D]'
                                    : 'bg-white text-slate-400 border-slate-200'
                                }`}
                              >
                                +{node.lesson.xpReward} XP
                              </span>
                            </button>

                            {/* Lesson label card */}
                            <div className="mt-4 text-center max-w-[190px] sm:max-w-[230px]">
                              <p
                                className={`text-xs sm:text-sm font-extrabold leading-snug ${
                                  isLocked ? 'text-slate-400' : 'text-[#071A3D]'
                                }`}
                              >
                                {node.lesson.titleAr}
                              </p>
                              <div className="mt-0.5 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-500">
                                {isFinal && (
                                  <span className="text-amber-600 font-extrabold">
                                    {JOURNEY_STRINGS.finalChallengeBadge}
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-0.5">
                                  <Clock className="w-3 h-3" />
                                  {node.lesson.estimatedMinutes} د
                                </span>
                                {isCompleted && (
                                  <span className="text-[#16958E] font-extrabold">
                                    {JOURNEY_STRINGS.completedLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>

      {/* Mobile/Desktop Sticky Continue CTA */}
      {nextLesson && !loading && (
        <div className="fixed bottom-4 inset-x-0 px-4 z-30 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={() => onOpenLesson(nextLesson)}
              className="w-full py-3.5 px-5 rounded-2xl bg-[#071A3D] hover:bg-[#0d285a] text-white font-extrabold text-sm shadow-[0_10px_28px_rgba(7,26,61,0.28)] flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-[#16958E] flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 fill-current" />
                </span>
                <div className="text-right min-w-0">
                  <p className="text-[10px] text-[#BCEBFF] font-bold">
                    {JOURNEY_STRINGS.continueLearning}
                  </p>
                  <p className="text-xs sm:text-sm font-extrabold truncate">{nextLesson.titleAr}</p>
                </div>
              </div>
              <ChevronLeft className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
