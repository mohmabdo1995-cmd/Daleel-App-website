import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Check,
  CheckCircle2,
  Flame,
  Image as ImageIcon,
  RotateCcw,
  Trophy,
  X,
  XCircle,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { JourneyLesson, StudentJourneyLessonProgress } from '../../../types/journey';
import { JOURNEY_ACHIEVEMENTS, JOURNEY_STRINGS } from '../journeyStrings';
import {
  buildTrueFalseChallengesFromLesson,
  pickSuccessPhrase,
  TrueFalseChallenge,
} from '../journeyTrueFalseAdapter';
import { EnoCharacter, EnoMood } from './EnoCharacter';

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

type PlayerPhase = 'exercise' | 'review_intro' | 'review' | 'complete';

interface RecordedMistake {
  challenge: TrueFalseChallenge;
  firstSelectedAnswer: boolean;
}

/**
 * Clean resilient diagram image container with zero-broken-image fallback & tap zoom.
 */
const ChallengeDiagramImage: React.FC<{
  src: string;
  caption?: string;
  onZoom: () => void;
}> = ({ src, caption, onZoom }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-5 flex flex-col items-center justify-center text-center gap-2">
        <ImageIcon className="w-8 h-8 text-[#AFAFAF]" />
        <p className="text-xs font-bold text-[#777777]">
          {caption || 'رسم توضيحي طبي — تعذّر تحميل الصورة مؤقتاً'}
        </p>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onZoom}
      className="group relative w-full rounded-2xl border-2 border-[#E5E5E5] bg-white overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1CB0F6]/40 cursor-zoom-in"
      aria-label="تكبير الرسم التوضيحي"
    >
      <img
        src={src}
        alt={caption || 'رسم طبي توضيحي'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full max-h-48 sm:max-h-56 object-contain bg-[#FAFAFA] p-2"
      />
      <span className="absolute bottom-2 left-2 w-8 h-8 rounded-xl bg-white/90 border border-[#E5E5E5] flex items-center justify-center text-[#777777] group-hover:text-[#1CB0F6]">
        <ZoomIn className="w-4 h-4" />
      </span>
    </button>
  );
};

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
  // Deterministically normalize all activities (legacy 7 types + new rich True/False) into binary True/False
  const challenges = useMemo(() => buildTrueFalseChallengesFromLesson(lesson), [lesson]);

  const [phase, setPhase] = useState<PlayerPhase>(challenges.length === 0 ? 'complete' : 'exercise');
  const [mainIndex, setMainIndex] = useState(0);
  const [firstPassCorrectCount, setFirstPassCorrectCount] = useState(0);

  // Wrong-Answer Review State
  const [mistakes, setMistakes] = useState<RecordedMistake[]>([]);
  const [reviewQueue, setReviewQueue] = useState<TrueFalseChallenge[]>([]);
  const [reviewFixedCount, setReviewFixedCount] = useState(0);
  const [reviewTotalInitial, setReviewTotalInitial] = useState(0);

  // Current question interaction state
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const [lastWasCorrect, setLastWasCorrect] = useState<boolean | null>(null);

  // Completion & UI states
  const [completing, setCompleting] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<CompletionSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);
  const [emptyLessonAutoFinished, setEmptyLessonAutoFinished] = useState(false);

  const activeChallenge: TrueFalseChallenge | undefined =
    phase === 'review' ? reviewQueue[0] : challenges[mainIndex];

  // Progress bar calculation
  const progressPercent = useMemo(() => {
    if (phase === 'review') {
      if (reviewTotalInitial === 0) return 100;
      const done = reviewFixedCount + (checked && lastWasCorrect ? 1 : 0);
      return Math.min(100, Math.round((done / reviewTotalInitial) * 100));
    }
    if (challenges.length === 0) return 100;
    const done = mainIndex + (checked ? 1 : 0);
    return Math.min(100, Math.round((done / challenges.length) * 100));
  }, [phase, reviewTotalInitial, reviewFixedCount, checked, lastWasCorrect, challenges.length, mainIndex]);

  // Subtle background resume draft-save during main pass (never during preview or completed replay)
  useEffect(() => {
    if (
      previewMode ||
      phase !== 'exercise' ||
      !onSaveDraftProgress ||
      challenges.length === 0 ||
      initialProgress?.status === 'completed'
    ) {
      return;
    }
    const doneSourceIds = challenges
      .slice(0, mainIndex)
      .map((c) => c.sourceActivityId);
    onSaveDraftProgress(mainIndex, Array.from(new Set(doneSourceIds)));
  }, [mainIndex, phase, previewMode, challenges, initialProgress?.status]);

  // Handle lessons that have 0 activities safely
  useEffect(() => {
    if (challenges.length === 0 && !emptyLessonAutoFinished) {
      setEmptyLessonAutoFinished(true);
      void finalizeLesson(100);
    }
  }, [challenges.length, emptyLessonAutoFinished]);

  const triggerCelebration = () => {
    if (typeof window === 'undefined') return;
    try {
      confetti({
        particleCount: 95,
        spread: 76,
        origin: { y: 0.6 },
        colors: ['#58CC02', '#16958E', '#1CB0F6', '#FFC800'],
      });
    } catch {
      // ignore non-browser env
    }
  };

  const finalizeLesson = async (accuracyPercent: number) => {
    if (previewMode) {
      setCompletionSummary({
        xpAwardedNow: lesson.xpReward,
        partBonusAwardedNow: 0,
        currentStreak: 1,
        newlyUnlockedAchievementIds: [],
        alreadyCompleted: false,
        isGuest: true,
        scorePercent: accuracyPercent,
      });
      setPhase('complete');
      triggerCelebration();
      return;
    }

    setCompleting(true);
    setErrorMsg(null);
    try {
      const summary = await onCompleteLesson(accuracyPercent);
      if (summary) {
        setCompletionSummary({ ...summary, scorePercent: accuracyPercent });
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
          scorePercent: accuracyPercent,
        });
        setPhase('complete');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر حفظ إكمال الدرس حالياً.');
    } finally {
      setCompleting(false);
    }
  };

  const handleVerifyAnswer = () => {
    if (!activeChallenge || selectedAnswer === null || checked) return;
    const isCorrect = selectedAnswer === activeChallenge.correctAnswer;
    setChecked(true);
    setLastWasCorrect(isCorrect);

    if (phase === 'exercise') {
      if (isCorrect) {
        setFirstPassCorrectCount((c) => c + 1);
      } else {
        setMistakes((prev) => [
          ...prev,
          { challenge: activeChallenge, firstSelectedAnswer: selectedAnswer },
        ]);
      }
    }
  };

  const handleContinueAfterFeedback = () => {
    if (!activeChallenge || !checked) return;

    const wasCorrect = Boolean(lastWasCorrect);
    setSelectedAnswer(null);
    setChecked(false);
    setLastWasCorrect(null);

    if (phase === 'exercise') {
      if (mainIndex < challenges.length - 1) {
        setMainIndex((i) => i + 1);
      } else {
        // Main pass finished — check if wrong-answer review is required!
        if (mistakes.length > 0) {
          setPhase('review_intro');
        } else {
          const acc = challenges.length > 0 ? Math.round((firstPassCorrectCount / challenges.length) * 100) : 100;
          void finalizeLesson(acc);
        }
      }
      return;
    }

    if (phase === 'review') {
      if (wasCorrect) {
        const remaining = reviewQueue.slice(1);
        setReviewFixedCount((c) => c + 1);
        if (remaining.length === 0) {
          const acc = challenges.length > 0 ? Math.round((firstPassCorrectCount / challenges.length) * 100) : 100;
          void finalizeLesson(acc);
        } else {
          setReviewQueue(remaining);
        }
      } else {
        // Keep wrong question at the back of the queue until mastered!
        const [currentItem, ...rest] = reviewQueue;
        setReviewQueue([...rest, currentItem]);
      }
    }
  };

  const handleStartReview = () => {
    const queue = mistakes.map((m) => m.challenge);
    setReviewQueue(queue);
    setReviewTotalInitial(queue.length);
    setReviewFixedCount(0);
    setSelectedAnswer(null);
    setChecked(false);
    setLastWasCorrect(null);
    setPhase('review');
  };

  // Determine ENO's live animated mood
  const enoMood: EnoMood = useMemo(() => {
    if (phase === 'complete') return 'completion';
    if (phase === 'review_intro') return 'encouragement';
    if (checked) return lastWasCorrect ? 'correct' : 'incorrect';
    if (phase === 'review') return 'encouragement';
    return 'idle';
  }, [phase, checked, lastWasCorrect]);

  // Keyboard support: Enter triggers Check / Continue cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (zoomedImg) {
        if (e.key === 'Escape') setZoomedImg(null);
        return;
      }
      if (e.key === 'Enter' && (phase === 'exercise' || phase === 'review')) {
        if (!checked && selectedAnswer !== null) {
          e.preventDefault();
          handleVerifyAnswer();
        } else if (checked) {
          e.preventDefault();
          handleContinueAfterFeedback();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // ==================== 1. REVIEW INTRO SCREEN ====================
  if (phase === 'review_intro') {
    return (
      <div dir="rtl" className="min-h-screen bg-white text-[#3C3C3C] flex flex-col">
        <header className="px-4 h-14 flex items-center justify-between max-w-xl w-full mx-auto">
          <button
            type="button"
            onClick={onExit}
            aria-label="إغلاق"
            className="w-10 h-10 rounded-full hover:bg-[#F2F2F2] flex items-center justify-center text-[#AFAFAF] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <span className="text-sm font-extrabold text-[#FF9600]">مراجعة الأخطاء</span>
          <span className="w-10" />
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-md mx-auto space-y-6">
          <EnoCharacter mood="encouragement" size="xl" />

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#3C3C3C]">
              خطوة رائعة! لنثبّت المعلومة
            </h2>
            <p className="text-sm sm:text-base text-[#777777] leading-relaxed">
              أخطأت في{' '}
              <span className="font-extrabold text-[#FF9600] tabular-nums">
                {mistakes.length}
              </span>{' '}
              {mistakes.length === 1 ? 'سؤال' : 'أسئلة'}. لنعد مراجعتها معاً الآن حتى تتقن الدرس بالكامل!
            </p>
          </div>
        </main>

        <footer className="p-4 sm:p-5 border-t-2 border-[#E5E5E5] bg-white">
          <div className="max-w-xl mx-auto">
            <button
              type="button"
              onClick={handleStartReview}
              className="w-full py-3.5 rounded-2xl bg-[#58CC02] hover:bg-[#61D800] text-white font-extrabold text-base border-b-4 border-[#46A302] active:translate-y-[2px] active:border-b-2 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>ابدأ مراجعة الأخطاء</span>
            </button>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== 2. COMPLETION / SUCCESS SCREEN ====================
  if (phase === 'complete') {
    const unlockedDefs = JOURNEY_ACHIEVEMENTS.filter((a) =>
      (completionSummary?.newlyUnlockedAchievementIds || []).includes(a.id)
    );
    const displayXp =
      (completionSummary?.xpAwardedNow || 0) + (completionSummary?.partBonusAwardedNow || 0);
    const displayAcc =
      completionSummary?.scorePercent ??
      (challenges.length > 0 ? Math.round((firstPassCorrectCount / challenges.length) * 100) : 100);

    return (
      <div dir="rtl" className="min-h-screen bg-white text-[#3C3C3C] flex flex-col">
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center max-w-md mx-auto space-y-6">
          <EnoCharacter mood="completion" size="xl" />

          {previewMode && (
            <span className="text-xs font-extrabold text-[#B86A00]">
              وضع معاينة الأدمن — لم يُحفظ أي تقدم
            </span>
          )}

          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#58CC02]">
              {completionSummary?.alreadyCompleted ? 'مراجعة موفّقة!' : 'اكتمل الدرس!'}
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#777777]">{lesson.titleAr}</p>
            {mistakes.length === 0 && challenges.length > 0 && (
              <p className="text-xs font-extrabold text-[#16958E] pt-1">
                أجبت على جميع الأسئلة بشكل صحيح من المحاولة الأولى!
              </p>
            )}
          </div>

          {errorMsg && (
            <div className="w-full p-3.5 rounded-2xl bg-[#FFDFE0] border-2 border-[#FF4B4B] text-[#B81D1D] text-xs font-bold">
              {errorMsg}
            </div>
          )}

          {/* Clean Duolingo 3-card reward strip */}
          <div className="grid grid-cols-3 gap-3 w-full tabular-nums">
            <div className="rounded-2xl border-2 border-[#FFC800] overflow-hidden bg-white">
              <div className="bg-[#FFC800] text-white text-[10px] font-extrabold py-1">XP</div>
              <div className="py-3 text-lg font-extrabold text-[#E5A800] flex items-center justify-center gap-1">
                <Zap className="w-4 h-4 fill-[#FFC800]" />
                +{displayXp}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#FF9600] overflow-hidden bg-white">
              <div className="bg-[#FF9600] text-white text-[10px] font-extrabold py-1">
                السلسلة
              </div>
              <div className="py-3 text-lg font-extrabold text-[#FF9600] flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 fill-[#FF9600]" />
                {completionSummary?.currentStreak ?? 1}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#58CC02] overflow-hidden bg-white">
              <div className="bg-[#58CC02] text-white text-[10px] font-extrabold py-1">الدقة</div>
              <div className="py-3 text-lg font-extrabold text-[#58CC02] flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {displayAcc}%
              </div>
            </div>
          </div>

          {(completionSummary?.partBonusAwardedNow || 0) > 0 && (
            <div className="w-full p-3 rounded-2xl bg-[#FFF6D6] border-2 border-[#FFC800] text-xs font-extrabold text-[#946800] flex items-center justify-center gap-2">
              <Award className="w-4 h-4 shrink-0" />
              <span>
                مكافأة إتمام الوحدة كاملة: +{completionSummary!.partBonusAwardedNow} XP
              </span>
            </div>
          )}

          {unlockedDefs.length > 0 && (
            <div className="w-full p-4 rounded-2xl bg-[#D7FFB8]/45 border-2 border-[#58CC02]/40 text-right space-y-1.5">
              <p className="text-xs font-extrabold text-[#46A302]">إنجازات جديدة مفتوحة</p>
              {unlockedDefs.map((ach) => (
                <div key={ach.id} className="flex items-center gap-2 text-xs font-bold text-[#3C3C3C]">
                  <Trophy className="w-4 h-4 text-[#E5A800] shrink-0" />
                  <span>{ach.titleAr}</span>
                </div>
              ))}
            </div>
          )}

          {completionSummary?.isGuest && !previewMode && (
            <p className="text-xs text-[#AFAFAF] font-bold">
              {JOURNEY_STRINGS.guestLocalBadge}
            </p>
          )}
        </main>

        <footer className="p-4 sm:p-5 border-t-2 border-[#E5E5E5] bg-white">
          <div className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2.5">
            {hasNextLesson && onContinueToNext && !previewMode && (
              <button
                type="button"
                onClick={onContinueToNext}
                className="flex-1 py-3.5 rounded-2xl bg-[#58CC02] hover:bg-[#61D800] text-white font-extrabold text-base border-b-4 border-[#46A302] active:translate-y-[2px] active:border-b-2 transition-all cursor-pointer"
              >
                متابعة للدرس التالي
              </button>
            )}
            <button
              type="button"
              disabled={completing}
              onClick={onExit}
              className={`py-3.5 px-6 rounded-2xl font-extrabold text-base transition-all cursor-pointer ${
                hasNextLesson && onContinueToNext && !previewMode
                  ? 'bg-white hover:bg-[#F7F7F7] text-[#1CB0F6] border-2 border-[#E5E5E5] border-b-4'
                  : 'flex-1 bg-[#58CC02] hover:bg-[#61D800] text-white border-b-4 border-[#46A302]'
              }`}
            >
              {previewMode ? 'إغلاق المعاينة' : JOURNEY_STRINGS.backToSubject}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== 3. MINIMAL DUOLINGO EXERCISE SCREEN (References B & C) ====================
  return (
    <div dir="rtl" className="min-h-screen bg-white text-[#3C3C3C] flex flex-col">
      {/* Ultra-Minimal Top Progress Row */}
      <header className="w-full max-w-xl mx-auto px-4 pt-4 pb-2 flex items-center gap-3.5 shrink-0">
        <button
          type="button"
          onClick={onExit}
          aria-label="إغلاق الدرس"
          className="w-10 h-10 -mr-2 rounded-full hover:bg-[#F2F2F2] flex items-center justify-center text-[#AFAFAF] hover:text-[#777777] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-6 h-6 stroke-[2.6]" />
        </button>

        {/* Thick Glossy Horizontal Progress Bar (Reference B) */}
        <div className="flex-1 h-4 rounded-full bg-[#E5E5E5] overflow-hidden">
          <div
            className={`h-full rounded-full relative transition-all duration-300 ease-out ${
              phase === 'review' ? 'bg-[#FF9600]' : 'bg-[#58CC02]'
            }`}
            style={{ width: `${Math.max(phase === 'exercise' && mainIndex === 0 && !checked ? 6 : 10, progressPercent)}%` }}
          >
            <span className="absolute top-1 inset-x-2 h-1 rounded-full bg-white/30" />
          </div>
        </div>

        <span className="text-xs font-extrabold text-[#AFAFAF] tabular-nums shrink-0">
          {phase === 'review'
            ? `${reviewFixedCount}/${reviewTotalInitial}`
            : `${Math.min(challenges.length, mainIndex + 1)}/${challenges.length}`}
        </span>
      </header>

      {/* Focused Single-Task Exercise Area */}
      <main className="flex-1 w-full max-w-xl mx-auto px-5 py-4 sm:py-6 flex flex-col justify-center gap-6">
        {activeChallenge && (
          <>
            {/* Clear Short Arabic Heading (plus quiet review label only when reviewing) */}
            <div className="space-y-1">
              {phase === 'review' && (
                <p className="text-xs font-extrabold text-[#FF9600]">مراجعة الأخطاء السابقة</p>
              )}
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#3C3C3C] leading-snug">
                {activeChallenge.instructionAr}
              </h1>
            </div>

            {/* Optional Verified Medical Diagram for image-based challenges */}
            {activeChallenge.imageUrl && (
              <ChallengeDiagramImage
                key={activeChallenge.id}
                src={activeChallenge.imageUrl}
                caption={activeChallenge.imageCaption}
                onZoom={() => setZoomedImg(activeChallenge.imageUrl!)}
              />
            )}

            {/* Speech Bubble Beside ENO Character (Reference B) */}
            <div className="flex items-center gap-3 sm:gap-4">
              <EnoCharacter mood={enoMood} size="md" />

              <div className="relative flex-1 min-w-0 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 sm:p-5">
                {/* Right-pointing tail toward ENO (RTL layout) */}
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-[9px] -translate-y-1/2 w-4 h-4 rotate-45 bg-white border-t-2 border-r-2 border-[#E5E5E5]"
                />
                <div className="relative space-y-2">
                  {activeChallenge.context && (
                    <p className="text-xs font-bold text-[#AFAFAF] leading-snug">
                      {activeChallenge.context}
                    </p>
                  )}
                  <p className="text-base sm:text-lg font-bold text-[#3C3C3C] leading-relaxed">
                    {activeChallenge.statement}
                  </p>
                  {activeChallenge.medicalTermEn && (
                    <p
                      dir="ltr"
                      className="text-xs font-extrabold text-[#16958E] text-right pt-0.5"
                    >
                      {activeChallenge.medicalTermEn}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Large Tactile Binary True / False Answer Area */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-1">
              {(
                [
                  { value: true, label: 'صحيحة', Icon: Check },
                  { value: false, label: 'خطأ', Icon: X },
                ] as const
              ).map(({ value, label, Icon }) => {
                const isSelected = selectedAnswer === value;
                const isCorrectChoice = checked && activeChallenge.correctAnswer === value;
                const isWrongSelected = checked && isSelected && !lastWasCorrect;

                let btnClass =
                  'bg-white border-[#E5E5E5] text-[#3C3C3C] hover:bg-[#F7F7F7]';
                let iconWrap = 'bg-[#F2F2F2] text-[#777777]';

                if (checked) {
                  if (isCorrectChoice) {
                    btnClass = 'bg-[#D7FFB8] border-[#58CC02] text-[#46A302]';
                    iconWrap = 'bg-[#58CC02] text-white';
                  } else if (isWrongSelected) {
                    btnClass = 'bg-[#FFDFE0] border-[#FF4B4B] text-[#EA2B2B]';
                    iconWrap = 'bg-[#FF4B4B] text-white';
                  } else {
                    btnClass = 'bg-white border-[#E5E5E5] text-[#CECECE] opacity-60';
                    iconWrap = 'bg-[#F2F2F2] text-[#CECECE]';
                  }
                } else if (isSelected) {
                  btnClass = 'bg-[#DDF4FF] border-[#1CB0F6] text-[#1899D6]';
                  iconWrap = 'bg-[#1CB0F6] text-white';
                }

                return (
                  <button
                    key={String(value)}
                    type="button"
                    disabled={checked}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedAnswer(value)}
                    className={`min-h-[68px] sm:min-h-[76px] px-4 py-3 rounded-2xl border-2 border-b-4 transition-all duration-150 flex items-center justify-center gap-2.5 text-lg font-extrabold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1CB0F6]/30 ${
                      !checked ? 'active:translate-y-[2px] active:border-b-2 cursor-pointer' : 'cursor-default'
                    } ${btnClass}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${iconWrap}`}
                    >
                      <Icon className="w-5 h-5 stroke-[3]" />
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Bottom Action & Integrated Reference-C Feedback Panel (NOT a modal/toast!) */}
      {!checked ? (
        <footer className="sticky bottom-0 z-20 w-full bg-white border-t-2 border-[#E5E5E5] px-4 py-4 sm:py-5">
          <div className="max-w-xl mx-auto">
            <button
              type="button"
              disabled={selectedAnswer === null}
              onClick={handleVerifyAnswer}
              className={`w-full py-3.5 sm:py-4 rounded-2xl font-extrabold text-base sm:text-lg transition-all duration-150 ${
                selectedAnswer === null
                  ? 'bg-[#E5E5E5] text-[#AFAFAF] border-b-4 border-[#CFCFCF] cursor-not-allowed'
                  : 'bg-[#58CC02] hover:bg-[#61D800] text-white border-b-4 border-[#46A302] active:translate-y-[2px] active:border-b-2 cursor-pointer'
              }`}
            >
              تحقق
            </button>
          </div>
        </footer>
      ) : (
        <footer
          className={`sticky bottom-0 z-20 w-full px-4 py-5 sm:py-6 journey-slide-up ${
            lastWasCorrect ? 'bg-[#D7FFB8]' : 'bg-[#FFDFE0]'
          }`}
        >
          <div className="max-w-xl mx-auto space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  lastWasCorrect ? 'bg-[#58CC02] text-white' : 'bg-[#FF4B4B] text-white'
                }`}
              >
                {lastWasCorrect ? (
                  <Check className="w-5 h-5 stroke-[3.5]" />
                ) : (
                  <XCircle className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p
                  className={`text-xl font-extrabold ${
                    lastWasCorrect ? 'text-[#46A302]' : 'text-[#EA2B2B]'
                  }`}
                >
                  {lastWasCorrect
                    ? pickSuccessPhrase(mainIndex + reviewFixedCount)
                    : 'إجابة غير صحيحة'}
                </p>

                {!lastWasCorrect && activeChallenge && (
                  <p className="text-sm font-extrabold text-[#B81D1D]">
                    الإجابة الصحيحة:{' '}
                    {activeChallenge.correctAnswer ? 'صحيحة' : 'خطأ'}
                  </p>
                )}

                {activeChallenge?.explanation && (
                  <p
                    className={`text-xs sm:text-sm font-bold leading-relaxed ${
                      lastWasCorrect ? 'text-[#397A00]' : 'text-[#9E1C1C]'
                    }`}
                  >
                    {activeChallenge.explanation}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinueAfterFeedback}
              className={`w-full py-3.5 sm:py-4 rounded-2xl text-white font-extrabold text-base sm:text-lg border-b-4 active:translate-y-[2px] active:border-b-2 transition-all cursor-pointer ${
                lastWasCorrect
                  ? 'bg-[#58CC02] hover:bg-[#61D800] border-[#46A302]'
                  : 'bg-[#FF4B4B] hover:bg-[#FF6161] border-[#EA2B2B]'
              }`}
            >
              متابعة
            </button>
          </div>
        </footer>
      )}

      {/* Diagram Zoom Lightbox */}
      {zoomedImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setZoomedImg(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedImg(null)}
            aria-label="إغلاق الصورة"
            className="absolute top-4 left-4 w-11 h-11 rounded-full bg-white text-[#3C3C3C] flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={zoomedImg}
            alt="رسم توضيحي مكبّر"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[85vh] object-contain rounded-2xl bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
