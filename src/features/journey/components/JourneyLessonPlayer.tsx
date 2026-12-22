import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { JourneyLesson, StudentJourneyLessonProgress } from '../../../types/journey';
import { JOURNEY_ACHIEVEMENTS, JOURNEY_ACTIVITY_LABELS, JOURNEY_STRINGS } from '../journeyStrings';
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
  onExit,
  onSaveDraftProgress,
  onCompleteLesson,
  onContinueToNext,
  hasNextLesson = false,
}) => {
  const activities = [...(lesson.activities || [])].sort((a, b) => a.order - b.order);
  const startIndex = Math.max(
    0,
    Math.min(
      Math.max(0, activities.length - 1),
      initialProgress?.status === 'in_progress' ? initialProgress.currentActivityIndex || 0 : 0
    )
  );

  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [completedActivityIds, setCompletedActivityIds] = useState<string[]>(
    initialProgress?.status === 'completed'
      ? activities.map((a) => a.id)
      : initialProgress?.completedActivityIds || []
  );
  const [scores, setScores] = useState<number[]>([]);
  const [completing, setCompleting] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<CompletionSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentActivity = activities[currentIndex];
  const progressPercent =
    activities.length > 0
      ? Math.round(((currentIndex + (completedActivityIds.includes(currentActivity?.id || '') ? 1 : 0)) / activities.length) * 100)
      : 100;

  // Auto-save resume state on navigation/completion changes (disabled in admin preview)
  useEffect(() => {
    if (previewMode || completionSummary || !onSaveDraftProgress || activities.length === 0) return;
    if (initialProgress?.status === 'completed') return;
    onSaveDraftProgress(currentIndex, completedActivityIds);
  }, [currentIndex, completedActivityIds, previewMode, completionSummary]);

  const triggerCelebration = () => {
    if (typeof window === 'undefined') return;
    try {
      confetti({
        particleCount: 85,
        spread: 72,
        origin: { y: 0.6 },
        colors: ['#16958E', '#071A3D', '#BCEBFF', '#F59E0B'],
      });
    } catch {
      // ignore non-browser env
    }
  };

  const finishLesson = async (finalScores: number[]) => {
    if (previewMode) {
      setCompletionSummary({
        xpAwardedNow: lesson.xpReward,
        partBonusAwardedNow: 0,
        currentStreak: 1,
        newlyUnlockedAchievementIds: [],
        alreadyCompleted: false,
        isGuest: true,
        scorePercent:
          finalScores.length > 0
            ? Math.round(finalScores.reduce((a, b) => a + b, 0) / finalScores.length)
            : 100,
      });
      return;
    }

    setCompleting(true);
    setErrorMsg(null);
    const avgScore =
      finalScores.length > 0
        ? Math.round(finalScores.reduce((a, b) => a + b, 0) / finalScores.length)
        : 100;
    try {
      const summary = await onCompleteLesson(avgScore);
      if (summary) {
        setCompletionSummary({ ...summary, scorePercent: avgScore });
        if (!summary.alreadyCompleted) triggerCelebration();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر حفظ إكمال الدرس حالياً.');
    } finally {
      setCompleting(false);
    }
  };

  const handleActivityComplete = async (scorePercent?: number) => {
    if (!currentActivity) return;
    const nextCompleted = completedActivityIds.includes(currentActivity.id)
      ? completedActivityIds
      : [...completedActivityIds, currentActivity.id];
    const nextScores = typeof scorePercent === 'number' ? [...scores, scorePercent] : scores;

    setCompletedActivityIds(nextCompleted);
    setScores(nextScores);

    if (currentIndex < activities.length - 1) {
      setCurrentIndex(currentIndex + 1);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      await finishLesson(nextScores);
    }
  };

  // ==================== COMPLETION SCREEN ====================
  if (completionSummary) {
    const unlockedDefs = JOURNEY_ACHIEVEMENTS.filter((a) =>
      completionSummary.newlyUnlockedAchievementIds.includes(a.id)
    );

    return (
      <div dir="rtl" className="min-h-screen bg-[#F6FAFB] text-[#071A3D] flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-3xl bg-white border-2 border-[#16958E]/30 shadow-[0_20px_50px_rgba(7,26,61,0.08)] p-6 sm:p-8 text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-[#16958E] to-[#0f7670] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(22,149,142,0.3)] mb-5">
            {lesson.isFinalChallenge ? (
              <Trophy className="w-10 h-10 text-amber-200" />
            ) : (
              <Sparkles className="w-10 h-10" />
            )}
          </div>

          {previewMode && (
            <span className="inline-block mb-3 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
              وضع معاينة الأدمن — لم يُحفظ أي تقدم في قاعدة البيانات
            </span>
          )}

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D]">
            {completionSummary.alreadyCompleted ? 'أتممت مراجعة الدرس!' : 'أحسنت! اكتمل الدرس'}
          </h2>
          <p className="text-sm text-slate-500 mt-1.5">{lesson.titleAr}</p>

          {/* Rewards Grid */}
          <div className="grid grid-cols-3 gap-2.5 mt-6">
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80">
              <Zap className="w-5 h-5 text-amber-500 fill-current mx-auto mb-1" />
              <p className="text-lg font-extrabold text-[#071A3D]">
                +{completionSummary.xpAwardedNow + completionSummary.partBonusAwardedNow}
              </p>
              <p className="text-[10px] font-bold text-slate-600">XP مكتسبة</p>
            </div>

            <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200/80">
              <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
              <p className="text-lg font-extrabold text-[#071A3D]">
                {completionSummary.currentStreak}
              </p>
              <p className="text-[10px] font-bold text-slate-600">أيام السلسلة</p>
            </div>

            <div className="p-3 rounded-2xl bg-[#BCEBFF]/35 border border-[#16958E]/20">
              <CheckCircle2 className="w-5 h-5 text-[#16958E] mx-auto mb-1" />
              <p className="text-lg font-extrabold text-[#071A3D]">
                {completionSummary.scorePercent ?? 100}%
              </p>
              <p className="text-[10px] font-bold text-slate-600">الدقة</p>
            </div>
          </div>

          {completionSummary.partBonusAwardedNow > 0 && (
            <div className="mt-4 p-3 rounded-2xl bg-gradient-to-l from-[#16958E]/15 to-[#BCEBFF]/30 border border-[#16958E]/30 text-xs font-extrabold text-[#071A3D] flex items-center justify-center gap-2">
              <Award className="w-4 h-4 text-[#16958E]" />
              <span>
                مكافأة إتمام الوحدة كاملة: +{completionSummary.partBonusAwardedNow} XP إضافية!
              </span>
            </div>
          )}

          {unlockedDefs.length > 0 && (
            <div className="mt-4 p-4 rounded-2xl bg-[#F6FAFB] border border-slate-200 text-right space-y-2">
              <p className="text-xs font-extrabold text-[#071A3D]">شارات جديدة مفتوحة:</p>
              {unlockedDefs.map((ach) => (
                <div key={ach.id} className="flex items-center gap-2 text-xs font-bold text-[#16958E]">
                  <Trophy className="w-4 h-4 shrink-0" />
                  <span>{ach.titleAr}</span>
                </div>
              ))}
            </div>
          )}

          {completionSummary.isGuest && !previewMode && (
            <p className="mt-4 text-[11px] font-bold text-slate-500 bg-slate-100 rounded-xl p-2.5">
              {JOURNEY_STRINGS.guestLocalBadge} — سجّل الدخول لحفظ النقاط والإنجازات رسمياً في حسابك.
            </p>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
            {hasNextLesson && onContinueToNext && !previewMode ? (
              <button
                type="button"
                onClick={onContinueToNext}
                className="flex-1 py-3.5 rounded-2xl bg-[#16958E] hover:bg-[#127b75] text-white font-extrabold text-sm shadow-[0_4px_0_#0f6d68] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>الدرس التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onExit}
              className={`py-3.5 px-5 rounded-2xl font-extrabold text-sm cursor-pointer ${
                hasNextLesson && onContinueToNext && !previewMode
                  ? 'bg-slate-100 hover:bg-slate-200 text-[#071A3D]'
                  : 'flex-1 bg-[#071A3D] hover:bg-[#0d285a] text-white'
              }`}
            >
              {previewMode ? 'إغلاق المعاينة' : JOURNEY_STRINGS.backToSubject}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== ACTIVE LESSON PLAYER ====================
  return (
    <div dir="rtl" className="min-h-screen bg-[#F6FAFB] text-[#071A3D] pb-16">
      {/* Top sticky progress bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              aria-label="إغلاق الدرس"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#071A3D] shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex-1 h-3 rounded-full bg-slate-200/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#16958E] to-[#0ea5a0] transition-all duration-300"
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>

            <span className="text-xs font-extrabold text-[#071A3D] shrink-0 tabular-nums">
              {activities.length > 0 ? `${currentIndex + 1}/${activities.length}` : '0/0'}
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              {previewMode && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold shrink-0">
                  معاينة
                </span>
              )}
              <span className="font-extrabold text-[#071A3D] truncate">{lesson.titleAr}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-[11px] font-bold text-slate-500">
              <span className="inline-flex items-center gap-0.5 text-amber-600">
                <Zap className="w-3 h-3 fill-current" />+{lesson.xpReward} XP
              </span>
              <span className="hidden sm:inline-flex items-center gap-0.5">
                <Clock className="w-3 h-3" />
                {lesson.estimatedMinutes} د
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {isGuest && !previewMode && (
          <div className="px-3.5 py-2 rounded-xl bg-[#BCEBFF]/30 border border-[#16958E]/20 text-[11px] font-bold text-[#071A3D] text-center">
            {JOURNEY_STRINGS.guestLocalBadge}
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold">
            {errorMsg}
          </div>
        )}

        {activities.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#BCEBFF]/45 text-[#16958E] flex items-center justify-center">
              <BookOpen className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-extrabold text-[#071A3D]">{lesson.titleAr}</h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              {lesson.summary || 'لا توجد أنشطة تفاعلية مضافة في هذا الدرس حتى الآن.'}
            </p>
            <button
              type="button"
              disabled={completing}
              onClick={() => finishLesson([])}
              className="px-6 py-3 rounded-2xl bg-[#16958E] text-white font-extrabold text-sm cursor-pointer"
            >
              {completing ? 'جاري الحفظ...' : 'إكمال الدرس'}
            </button>
          </div>
        ) : (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-[0_8px_28px_rgba(7,26,61,0.04)] space-y-5">
            {/* Activity Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#BCEBFF]/45 text-[#071A3D] text-[10px] font-extrabold mb-1.5">
                  {JOURNEY_ACTIVITY_LABELS[currentActivity.type]?.ar || currentActivity.type}
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#071A3D]">
                  {currentActivity.title}
                </h2>
                {currentActivity.instructions && (
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    {currentActivity.instructions}
                  </p>
                )}
              </div>
            </div>

            {/* Interactive Body */}
            <JourneyActivityRenderer
              key={currentActivity.id}
              activity={currentActivity}
              alreadyCompleted={completedActivityIds.includes(currentActivity.id)}
              onComplete={handleActivityComplete}
            />

            {/* Optional Back/Next Step Controls */}
            {activities.length > 1 && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#071A3D] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                  النشاط السابق
                </button>

                <span className="text-[11px] font-bold text-slate-400">
                  {completing ? 'جاري حفظ التقدم...' : `النشاط ${currentIndex + 1} من ${activities.length}`}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Lesson References Footer */}
        {lesson.references && lesson.references.length > 0 && (
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-extrabold text-[#071A3D] mb-2">مراجع الدرس</p>
            <ul className="space-y-1">
              {lesson.references.map((ref, i) => (
                <li key={i} className="text-xs text-slate-600 flex items-center gap-1.5">
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="break-all">{ref}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
};
