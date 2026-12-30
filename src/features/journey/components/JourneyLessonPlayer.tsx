import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Flame,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  JourneyActivityType,
  JourneyEmbeddedQuestion,
  JourneyLesson,
  StudentJourneyLessonProgress,
} from '../../../types/journey';
import { JOURNEY_ACHIEVEMENTS, JOURNEY_ACTIVITY_LABELS, JOURNEY_STRINGS } from '../journeyStrings';
import { getVisibleLessonActivities } from '../journeyActivityEngine';
import { JourneyService } from '../../../services/journeyService';
import { EnoCharacter, EnoMood } from './EnoCharacter';
import { JourneyActivityRenderer } from './JourneyActivityRenderer';

interface CompletionSummary {
  xpAwardedNow: number;
  partBonusAwardedNow: number;
  currentStreak: number;
  newlyUnlockedAchievementIds: string[];
  alreadyCompleted: boolean;
  isGuest: boolean;
  scorePercent?: number;
}

interface JourneyLessonPlayerProps {
  lesson: JourneyLesson;
  initialProgress?: StudentJourneyLessonProgress;
  previewMode?: boolean;
  isGuest?: boolean;
  userId?: string | null;
  unitLessons?: JourneyLesson[];
  onExit: () => void;
  onSaveDraftProgress?: (currentActivityIndex: number, completedActivityIds: string[]) => void;
  onCompleteLesson: (scorePercent?: number) => Promise<CompletionSummary | null>;
  onContinueToNext?: () => void;
  hasNextLesson?: boolean;
}

export const JourneyLessonPlayer: React.FC<JourneyLessonPlayerProps> = ({
  lesson,
  initialProgress,
  previewMode = false,
  isGuest = false,
  userId = null,
  unitLessons = [],
  onExit,
  onSaveDraftProgress,
  onCompleteLesson,
  onContinueToNext,
  hasNextLesson = false,
}) => {
  // Show only published activities to students; show drafts too in admin preview mode
  const activities = useMemo(
    () => getVisibleLessonActivities(lesson, previewMode),
    [lesson, previewMode]
  );

  const initialIdx = useMemo(() => {
    if (previewMode || initialProgress?.status === 'completed') return 0;
    const savedIdx = initialProgress?.currentActivityIndex ?? 0;
    return Math.max(0, Math.min(Math.max(0, activities.length - 1), savedIdx));
  }, [previewMode, initialProgress, activities.length]);

  const [activityIndex, setActivityIndex] = useState(initialIdx);
  const [completedActivityIds, setCompletedActivityIds] = useState<string[]>(
    () => initialProgress?.completedActivityIds || []
  );
  const [activityScores, setActivityScores] = useState<number[]>([]);
  const [enoMood, setEnoMood] = useState<EnoMood>('idle');
  const [phase, setPhase] = useState<'active' | 'complete'>(
    activities.length === 0 ? 'complete' : 'active'
  );

  const [completing, setCompleting] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<CompletionSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [emptyAutoFinished, setEmptyAutoFinished] = useState(false);

  const activeActivity = activities[activityIndex];

  const progressPercent = useMemo(() => {
    if (phase === 'complete') return 100;
    if (activities.length === 0) return 100;
    return Math.min(100, Math.round(((activityIndex + 0.25) / activities.length) * 100));
  }, [phase, activities.length, activityIndex]);

  const triggerCelebration = () => {
    if (typeof window === 'undefined') return;
    try {
      confetti({
        particleCount: 90,
        spread: 74,
        origin: { y: 0.6 },
        colors: ['#16958E', '#071A3D', '#BCEBFF', '#58CC02', '#FFC800'],
      });
    } catch {
      // ignore non-browser env
    }
  };

  const finalizeLesson = useCallback(
    async (avgScore: number) => {
      if (previewMode) {
        setCompletionSummary({
          xpAwardedNow: lesson.xpReward,
          partBonusAwardedNow: 0,
          currentStreak: 1,
          newlyUnlockedAchievementIds: [],
          alreadyCompleted: false,
          isGuest: true,
          scorePercent: avgScore,
        });
        setEnoMood('completion');
        setPhase('complete');
        triggerCelebration();
        return;
      }

      setCompleting(true);
      setErrorMsg(null);
      try {
        const summary = await onCompleteLesson(avgScore);
        if (summary) {
          setCompletionSummary({ ...summary, scorePercent: avgScore });
          setEnoMood('completion');
          setPhase('complete');
          if (!summary.alreadyCompleted) triggerCelebration();
        } else {
          setCompletionSummary({
            xpAwardedNow: lesson.xpReward,
            partBonusAwardedNow: 0,
            currentStreak: 1,
            newlyUnlockedAchievementIds: [],
            alreadyCompleted: false,
            isGuest,
            scorePercent: avgScore,
          });
          setEnoMood('completion');
          setPhase('complete');
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'تعذر حفظ إكمال الدرس حالياً.');
      } finally {
        setCompleting(false);
      }
    },
    [previewMode, lesson.xpReward, onCompleteLesson, isGuest]
  );

  // Auto-complete empty lessons cleanly so students are never stuck
  useEffect(() => {
    if (activities.length === 0 && !emptyAutoFinished) {
      setEmptyAutoFinished(true);
      void finalizeLesson(100);
    }
  }, [activities.length, emptyAutoFinished, finalizeLesson]);

  const handleRecordMistake = useCallback(
    (question: JourneyEmbeddedQuestion, activityType: JourneyActivityType) => {
      if (previewMode || !activeActivity) return;
      void JourneyService.recordStudentMistake({
        userId,
        lessonId: lesson.id,
        partId: lesson.partId,
        subjectId: lesson.subjectId,
        activityId: activeActivity.id,
        activityType,
        question,
      });
    },
    [previewMode, userId, lesson.id, lesson.partId, lesson.subjectId, activeActivity]
  );

  const handleResolveMistake = useCallback(
    (mistakeId: string) => {
      if (previewMode) return;
      void JourneyService.resolveStudentMistake(userId, mistakeId);
    },
    [previewMode, userId]
  );

  const handleActivityComplete = useCallback(
    (scorePercent?: number) => {
      if (!activeActivity) return;

      const updatedScores =
        typeof scorePercent === 'number' ? [...activityScores, scorePercent] : activityScores;
      setActivityScores(updatedScores);

      const nextCompleted = completedActivityIds.includes(activeActivity.id)
        ? completedActivityIds
        : [...completedActivityIds, activeActivity.id];
      setCompletedActivityIds(nextCompleted);

      setEnoMood('idle');

      if (activityIndex < activities.length - 1) {
        const nextIndex = activityIndex + 1;
        setActivityIndex(nextIndex);
        if (!previewMode && onSaveDraftProgress && initialProgress?.status !== 'completed') {
          onSaveDraftProgress(nextIndex, nextCompleted);
        }
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        const avg =
          updatedScores.length > 0
            ? Math.round(updatedScores.reduce((sum, v) => sum + v, 0) / updatedScores.length)
            : 100;
        void finalizeLesson(avg);
      }
    },
    [
      activeActivity,
      activityScores,
      completedActivityIds,
      activityIndex,
      activities.length,
      previewMode,
      onSaveDraftProgress,
      initialProgress?.status,
      finalizeLesson,
    ]
  );

  // ==================== COMPLETION SCREEN ====================
  if (phase === 'complete') {
    const unlockedDefs = JOURNEY_ACHIEVEMENTS.filter((a) =>
      (completionSummary?.newlyUnlockedAchievementIds || []).includes(a.id)
    );
    const displayXp =
      (completionSummary?.xpAwardedNow || 0) + (completionSummary?.partBonusAwardedNow || 0);
    const avgScore =
      completionSummary?.scorePercent ??
      (activityScores.length > 0
        ? Math.round(activityScores.reduce((a, b) => a + b, 0) / activityScores.length)
        : 100);

    return (
      <div dir="rtl" className="min-h-screen bg-[#F6FAFB] text-[#071A3D] flex flex-col">
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center max-w-md mx-auto space-y-6">
          <EnoCharacter mood="completion" size="xl" />

          {previewMode && (
            <span className="text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl">
              وضع معاينة الأدمن — لم يُحفظ أي تقدم
            </span>
          )}

          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#16958E]">
              {completionSummary?.alreadyCompleted ? 'مراجعة موفّقة!' : 'أحسنت! اكتمل الدرس'}
            </h2>
            <p className="text-sm sm:text-base font-bold text-slate-600">{lesson.titleAr}</p>
          </div>

          {errorMsg && (
            <div className="w-full p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-800 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 w-full tabular-nums">
            <div className="rounded-2xl border-2 border-[#FFC800] overflow-hidden bg-white">
              <div className="bg-[#FFC800] text-white text-[10px] font-extrabold py-1">XP</div>
              <div className="py-3 text-lg font-extrabold text-[#C99100] flex items-center justify-center gap-1">
                <Zap className="w-4 h-4 fill-[#FFC800]" />
                +{displayXp}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#FF9600] overflow-hidden bg-white">
              <div className="bg-[#FF9600] text-white text-[10px] font-extrabold py-1">السلسلة</div>
              <div className="py-3 text-lg font-extrabold text-[#E07C00] flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 fill-[#FF9600]" />
                {completionSummary?.currentStreak ?? 1}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#16958E] overflow-hidden bg-white">
              <div className="bg-[#16958E] text-white text-[10px] font-extrabold py-1">الدقة</div>
              <div className="py-3 text-lg font-extrabold text-[#16958E] flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {avgScore}%
              </div>
            </div>
          </div>

          {(completionSummary?.partBonusAwardedNow || 0) > 0 && (
            <div className="w-full p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-xs font-extrabold text-amber-900 flex items-center justify-center gap-2">
              <Award className="w-4 h-4 shrink-0" />
              <span>مكافأة إتمام الوحدة كاملة: +{completionSummary!.partBonusAwardedNow} XP</span>
            </div>
          )}

          {unlockedDefs.length > 0 && (
            <div className="w-full p-4 rounded-2xl bg-[#BCEBFF]/30 border-2 border-[#16958E]/30 text-right space-y-1.5">
              <p className="text-xs font-extrabold text-[#16958E]">إنجازات جديدة مفتوحة</p>
              {unlockedDefs.map((ach) => (
                <div key={ach.id} className="flex items-center gap-2 text-xs font-bold text-[#071A3D]">
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{ach.titleAr}</span>
                </div>
              ))}
            </div>
          )}

          {completionSummary?.isGuest && !previewMode && (
            <p className="text-xs text-slate-500 font-bold">{JOURNEY_STRINGS.guestLocalBadge}</p>
          )}
        </main>

        <footer className="p-4 sm:p-5 border-t border-slate-200 bg-white">
          <div className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2.5">
            {hasNextLesson && onContinueToNext && !previewMode && (
              <button
                type="button"
                onClick={onContinueToNext}
                className="flex-1 py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] cursor-pointer"
              >
                متابعة للدرس التالي
              </button>
            )}
            <button
              type="button"
              disabled={completing}
              onClick={onExit}
              className={`py-3.5 px-6 rounded-2xl font-extrabold text-sm cursor-pointer ${
                hasNextLesson && onContinueToNext && !previewMode
                  ? 'bg-white hover:bg-[#F6FAFB] text-[#071A3D] border-2 border-slate-200'
                  : 'flex-1 bg-[#16958E] hover:bg-[#127b75] text-white shadow-[0_4px_0_#0f6d68]'
              }`}
            >
              {previewMode ? 'إغلاق المعاينة' : JOURNEY_STRINGS.backToSubject}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== ACTIVE LESSON SCREEN ====================
  const typeMeta = activeActivity ? JOURNEY_ACTIVITY_LABELS[activeActivity.type] : null;
  const alreadyDoneActivity =
    Boolean(activeActivity) &&
    (initialProgress?.status === 'completed' ||
      completedActivityIds.includes(activeActivity.id));

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6FAFB] text-[#071A3D] flex flex-col">
      {/* Clean Minimal Top Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80">
        <div className="w-full max-w-2xl mx-auto px-4 h-16 flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            aria-label="إغلاق الدرس"
            className="w-10 h-10 rounded-xl hover:bg-[#F6FAFB] flex items-center justify-center text-slate-500 hover:text-[#071A3D] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="flex-1 h-3 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#16958E] transition-all duration-300 ease-out"
              style={{ width: `${Math.max(6, progressPercent)}%` }}
            />
          </div>

          <span className="text-xs font-extrabold text-slate-500 tabular-nums shrink-0">
            {activityIndex + 1}/{activities.length}
          </span>
        </div>
      </header>

      {/* Main Content Card */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5 sm:py-7 space-y-4">
        {/* Compact Lesson & Activity Context Header with Live ENO Companion */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
              <span className="text-[#16958E]">{typeMeta?.shortAr || 'نشاط'}</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500 truncate">{lesson.titleAr}</span>
              {previewMode && activeActivity?.status === 'draft' && (
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px]">
                  مسودة
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#071A3D] leading-snug">
              {activeActivity?.title || lesson.titleAr}
            </h1>
            {activeActivity?.instructions && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeActivity.instructions}
              </p>
            )}
          </div>

          <div className="shrink-0 hidden sm:block">
            <EnoCharacter mood={enoMood} size="sm" />
          </div>
        </div>

        {/* Previous Activity Step Navigation (for reviewing earlier steps) */}
        {activityIndex > 0 && (
          <div>
            <button
              type="button"
              onClick={() => {
                setEnoMood('idle');
                setActivityIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#071A3D] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              العودة للنشاط السابق
            </button>
          </div>
        )}

        {/* Active Interactive Activity Card */}
        {activeActivity && (
          <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm">
            <JourneyActivityRenderer
              key={activeActivity.id}
              activity={activeActivity}
              alreadyCompleted={alreadyDoneActivity}
              onComplete={handleActivityComplete}
              context={{
                userId,
                lesson,
                activityId: activeActivity.id,
                unitLessons,
                previewMode,
                onRecordMistake: handleRecordMistake,
                onResolveMistake: handleResolveMistake,
                onEnoMoodChange: setEnoMood,
              }}
            />
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold">
            {errorMsg}
          </div>
        )}
      </main>
    </div>
  );
};
