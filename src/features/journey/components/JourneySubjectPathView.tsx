import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  BookOpen,
  Check,
  ChevronRight,
  Flame,
  Lock,
  Star,
  Trophy,
  Zap,
  X,
} from 'lucide-react';
import {
  JourneyLesson,
  JourneyPart,
  JourneySubjectPathView as JourneySubjectPathViewData,
} from '../../../types/journey';
import { JOURNEY_STRINGS } from '../journeyStrings';
import { EnoCharacter, EnoMood } from './EnoCharacter';

interface JourneySubjectPathViewProps {
  pathView: JourneySubjectPathViewData;
  currentStreak?: number;
  loading: boolean;
  onBack: () => void;
  onOpenLesson: (lesson: JourneyLesson) => void;
  lockedToast?: string | null;
}

/**
 * Clean S-curve zigzag horizontal offset (in pixels) faithful to the Duolingo path.
 */
function getDuolingoOffset(index: number): number {
  const pattern = [0, 56, 72, 24, -44, -68, -28, 36];
  return pattern[index % pattern.length];
}

/**
 * Crisp inline Treasure Chest SVG matching Reference A's warm wooden & gold milestone chest.
 */
const TreasureChestSvg: React.FC<{ unlocked: boolean; earned: boolean }> = ({
  unlocked,
  earned,
}) => (
  <svg
    viewBox="0 0 88 76"
    className={`w-16 h-14 sm:w-[74px] sm:h-[64px] transition-transform duration-200 ${
      earned
        ? 'scale-105'
        : unlocked
        ? 'journey-bob'
        : 'opacity-75 grayscale-[35%]'
    }`}
    aria-hidden="true"
  >
    {/* Ground shadow */}
    <ellipse cx="44" cy="68" rx="31" ry="6" fill="#E5E5E5" />
    {/* Lid */}
    <path
      d="M14 26 C14 14, 24 10, 44 10 C64 10, 74 14, 74 26 L74 34 L14 34 Z"
      fill={earned ? '#FFC800' : unlocked ? '#D9822B' : '#CECECE'}
    />
    {/* Body */}
    <rect
      x="14"
      y="34"
      width="60"
      height="30"
      rx="6"
      fill={earned ? '#E5A800' : unlocked ? '#B9641B' : '#AFAFAF'}
    />
    {/* Dark inner seam when closed */}
    <rect
      x="14"
      y="33"
      width="60"
      height="6"
      fill={earned ? '#FFF0A8' : unlocked ? '#F6B97A' : '#E5E5E5'}
    />
    {/* Side vertical straps */}
    <rect
      x="22"
      y="12"
      width="8"
      height="52"
      rx="3"
      fill={earned ? '#FFF0A8' : unlocked ? '#F4C592' : '#DCDCDC'}
    />
    <rect
      x="58"
      y="12"
      width="8"
      height="52"
      rx="3"
      fill={earned ? '#FFF0A8' : unlocked ? '#F4C592' : '#DCDCDC'}
    />
    {/* Bottom trim */}
    <rect
      x="14"
      y="56"
      width="60"
      height="8"
      rx="4"
      fill={earned ? '#C78A00' : unlocked ? '#964E11' : '#969696'}
    />
    {/* Center clasp */}
    <circle
      cx="44"
      cy="36"
      r="8.5"
      fill={earned ? '#FFFFFF' : unlocked ? '#F4C592' : '#DCDCDC'}
      stroke={earned ? '#E5A800' : unlocked ? '#8A440B' : '#969696'}
      strokeWidth="2.5"
    />
    {earned && (
      <g fill="#FFE169">
        <circle cx="14" cy="10" r="3" />
        <circle cx="76" cy="8" r="2.5" />
        <path d="M44 0 L45.5 4 L49.5 5.5 L45.5 7 L44 11 L42.5 7 L38.5 5.5 L42.5 4 Z" />
      </g>
    )}
  </svg>
);

export const JourneySubjectPathView: React.FC<JourneySubjectPathViewProps> = ({
  pathView,
  currentStreak = 0,
  loading,
  onBack,
  onOpenLesson,
  lockedToast,
}) => {
  const { subject, parts, totalLessons, completedLessons, earnedXp, nextLesson } = pathView;
  const [guidePart, setGuidePart] = useState<JourneyPart | null>(null);
  const [chestInfo, setChestInfo] = useState<{ part: JourneyPart; earned: boolean } | null>(null);
  const currentNodeRef = useRef<HTMLDivElement | null>(null);

  const handleScrollToCurrent = () => {
    currentNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-white text-[#3C3C3C] pb-28">
      {/* Minimal Duolingo-style Top Info Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b-2 border-[#E5E5E5]">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={JOURNEY_STRINGS.backToJourney}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-extrabold text-[#777777] hover:text-[#3C3C3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
            <span className="max-w-[130px] sm:max-w-[200px] truncate text-[#3C3C3C]">
              {subject.nameAr}
            </span>
          </button>

          {/* Compact numeric stat strip — clean unboxed typography */}
          <div className="flex items-center gap-4 text-sm font-extrabold tabular-nums shrink-0">
            <span
              className={`inline-flex items-center gap-1 ${
                currentStreak > 0 ? 'text-[#FF9600]' : 'text-[#AFAFAF]'
              }`}
              title="السلسلة اليومية"
            >
              <Flame
                className={`w-5 h-5 ${currentStreak > 0 ? 'fill-[#FF9600]' : 'fill-[#E5E5E5] text-[#CECECE]'}`}
              />
              {currentStreak}
            </span>

            <span
              className="inline-flex items-center gap-1 text-[#1CB0F6]"
              title="نقاط الخبرة المكتسبة"
            >
              <Zap className="w-5 h-5 fill-[#1CB0F6]" />
              {earnedXp}
            </span>

            <span
              className="inline-flex items-center gap-1 text-[#58CC02]"
              title="الدروس المكتملة"
            >
              <Star className="w-4 h-4 fill-[#58CC02]" />
              {completedLessons}/{totalLessons}
            </span>
          </div>
        </div>
      </header>

      {/* Locked feedback strip */}
      {lockedToast && (
        <div className="max-w-md mx-auto px-4 pt-4">
          <div className="px-4 py-3 rounded-2xl bg-[#FFF4E0] border-2 border-[#FFD27D] text-[#8F5400] text-xs sm:text-sm font-bold flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0 text-[#FF9600]" />
            <span>{lockedToast}</span>
          </div>
        </div>
      )}

      {/* Main Learning Path Canvas */}
      <main className="max-w-md mx-auto px-4 pt-5 space-y-10">
        {loading ? (
          <div className="flex flex-col items-center gap-6 py-12">
            <div className="w-full h-24 rounded-2xl bg-[#E5E5E5] animate-pulse" />
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="w-[74px] h-[74px] rounded-full bg-[#E5E5E5] animate-pulse"
                style={{ transform: `translateX(${getDuolingoOffset(n)}px)` }}
              />
            ))}
          </div>
        ) : parts.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <div className="flex justify-center">
              <EnoCharacter mood="idle" size="lg" />
            </div>
            <h2 className="text-xl font-extrabold text-[#3C3C3C]">
              {JOURNEY_STRINGS.emptyPathTitle}
            </h2>
            <p className="text-sm text-[#777777] max-w-xs mx-auto leading-relaxed">
              {JOURNEY_STRINGS.emptyPathDesc}
            </p>
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 rounded-2xl bg-[#58CC02] hover:bg-[#61D800] text-white font-extrabold text-sm border-b-4 border-[#46A302] active:translate-y-[2px] active:border-b-2 transition-all cursor-pointer"
            >
              {JOURNEY_STRINGS.backToJourney}
            </button>
          </div>
        ) : (
          parts.map((partView, partIndex) => {
            const { part, unlocked, completed, completedLessonsCount, totalLessonsCount, nodes } =
              partView;

            // Choose expressive ENO mood for this unit
            const enoMood: EnoMood = completed
              ? 'completion'
              : !unlocked
              ? 'locked'
              : completedLessonsCount > 0
              ? 'encouragement'
              : 'idle';

            // Place ENO naturally beside the middle of the unit trail (alternating sides)
            const enoSide: 'left' | 'right' = partIndex % 2 === 0 ? 'left' : 'right';
            const enoAnchorIdx = Math.min(Math.max(0, nodes.length - 1), Math.floor(nodes.length / 2));

            return (
              <section key={part.id} className="space-y-7">
                {/* Iconic Duolingo Bright Green Unit Header Banner (Reference A) */}
                <div
                  className={`w-full rounded-2xl flex items-stretch overflow-hidden transition-colors ${
                    unlocked || completed
                      ? 'bg-[#58CC02] text-white border-b-4 border-[#46A302]'
                      : 'bg-[#E5E5E5] text-[#777777] border-b-4 border-[#CECECE]'
                  }`}
                >
                  <div className="flex-1 px-4 py-3.5 sm:px-5 sm:py-4 text-right min-w-0">
                    <p
                      className={`text-xs font-extrabold ${
                        unlocked || completed ? 'text-white/85' : 'text-[#8F8F8F]'
                      }`}
                    >
                      الوحدة {partIndex + 1}
                      {completed ? ` · ${JOURNEY_STRINGS.unitCompletedLabel}` : ''}
                      {!unlocked ? ` · ${JOURNEY_STRINGS.lockedLabel}` : ''}
                    </p>
                    <h2 className="text-lg sm:text-xl font-extrabold leading-snug mt-0.5 truncate">
                      {part.titleAr}
                    </h2>
                  </div>

                  {/* Guide / Notebook Icon Button on the Left (RTL mirror of Reference A) */}
                  <button
                    type="button"
                    onClick={() => setGuidePart(part)}
                    aria-label={`دليل الوحدة ${partIndex + 1}`}
                    className={`w-14 sm:w-16 shrink-0 flex items-center justify-center border-r-2 transition-colors cursor-pointer ${
                      unlocked || completed
                        ? 'border-[#46A302]/45 hover:bg-[#46A302]/20 text-white'
                        : 'border-[#CECECE] hover:bg-[#D8D8D8] text-[#777777]'
                    }`}
                  >
                    <BookOpen className="w-6 h-6" />
                  </button>
                </div>

                {/* Vertical Zigzagging Node Trail with Generous Whitespace */}
                {nodes.length === 0 ? (
                  <p className="text-center text-sm text-[#AFAFAF] py-4">
                    لا توجد دروس منشورة في هذه الوحدة بعد.
                  </p>
                ) : (
                  <div className="relative flex flex-col items-center gap-6 py-2">
                    {nodes.map((node, nodeIdx) => {
                      const offset = getDuolingoOffset(nodeIdx);
                      const isCompleted = node.state === 'completed';
                      const isCurrent = node.state === 'current';
                      const isLocked = node.state === 'locked';
                      const isFinal = node.lesson.isFinalChallenge;
                      const isNextSpotlight = nextLesson?.id === node.lesson.id;
                      const showEnoBeside = nodeIdx === enoAnchorIdx;

                      return (
                        <div
                          key={node.lesson.id}
                          ref={isNextSpotlight ? currentNodeRef : undefined}
                          className="relative w-full flex flex-col items-center"
                        >
                          {/* ENO Character floating naturally beside the learning path */}
                          {showEnoBeside && (
                            <div
                              className={`hidden min-[340px]:flex flex-col items-center absolute top-1/2 -translate-y-1/2 pointer-events-none select-none ${
                                enoSide === 'left' ? 'left-0 sm:-left-6' : 'right-0 sm:-right-6'
                              }`}
                            >
                              <EnoCharacter
                                mood={enoMood}
                                size={nodes.length <= 2 ? 'sm' : 'md'}
                              />
                              {/* 3 quiet star indicators matching Reference A */}
                              <div className="flex items-center gap-1 mt-0.5" aria-hidden="true">
                                {[0, 1, 2].map((sIdx) => {
                                  const lit =
                                    completed ||
                                    (totalLessonsCount > 0 &&
                                      completedLessonsCount / totalLessonsCount >= (sIdx + 1) / 3);
                                  return (
                                    <Star
                                      key={sIdx}
                                      className={`w-3.5 h-3.5 ${
                                        lit
                                          ? 'text-[#FFC800] fill-[#FFC800]'
                                          : 'text-[#E5E5E5] fill-[#E5E5E5]'
                                      }`}
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Zigzagging 3D Glossy Floating Node */}
                          <div
                            className="relative flex flex-col items-center"
                            style={{ transform: `translateX(${offset}px)` }}
                          >
                            {/* Floating "ابدأ" callout above active spotlight node */}
                            {isNextSpotlight && (
                              <div className="relative mb-2.5 journey-bob">
                                <span className="inline-block px-4 py-1.5 rounded-xl bg-white border-2 border-[#E5E5E5] text-[#58CC02] text-xs font-extrabold shadow-[0_3px_0_#E5E5E5] whitespace-nowrap">
                                  {JOURNEY_STRINGS.startLearning}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-white border-b-2 border-r-2 border-[#E5E5E5]"
                                />
                              </div>
                            )}

                            {/* Outer soft halo ring for spotlight current lesson */}
                            <div className="relative flex items-center justify-center">
                              {isNextSpotlight && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -inset-2.5 rounded-full border-[6px] border-[#E5E5E5] journey-node-pulse pointer-events-none"
                                />
                              )}

                              <button
                                type="button"
                                onClick={() => onOpenLesson(node.lesson)}
                                aria-label={node.lesson.titleAr}
                                aria-disabled={isLocked}
                                className={`relative flex items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1CB0F6]/40 overflow-hidden ${
                                  isFinal
                                    ? 'w-[80px] h-[74px] rounded-[26px]'
                                    : 'w-[74px] h-[70px] rounded-full'
                                } ${
                                  isCompleted
                                    ? 'bg-[#58CC02] text-white shadow-[0_7px_0_#46A302] hover:bg-[#61D800] active:translate-y-[4px] active:shadow-[0_3px_0_#46A302] cursor-pointer'
                                    : isCurrent
                                    ? 'bg-[#58CC02] text-white shadow-[0_7px_0_#46A302] hover:bg-[#61D800] active:translate-y-[4px] active:shadow-[0_3px_0_#46A302] cursor-pointer'
                                    : 'bg-[#E5E5E5] text-[#AFAFAF] shadow-[0_7px_0_#CECECE] cursor-not-allowed'
                                }`}
                              >
                                {/* Subtle glossy upper crescent highlight (Reference A 3D sheen) */}
                                {(isCompleted || isCurrent) && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute top-1.5 inset-x-3 h-3 rounded-full bg-white/25 pointer-events-none"
                                  />
                                )}

                                {isFinal ? (
                                  isLocked ? (
                                    <Lock className="w-7 h-7 stroke-[2.5]" />
                                  ) : (
                                    <Trophy className="w-8 h-8 fill-white/20 stroke-[2.4]" />
                                  )
                                ) : isCompleted ? (
                                  <Check className="w-8 h-8 stroke-[3.5]" />
                                ) : isCurrent ? (
                                  <Star className="w-8 h-8 fill-white stroke-white" />
                                ) : (
                                  <Lock className="w-6 h-6 stroke-[2.5]" />
                                )}
                              </button>
                            </div>

                            {/* Minimal concise lesson title underneath */}
                            <p
                              className={`mt-3 text-xs font-extrabold text-center max-w-[155px] leading-snug ${
                                isLocked ? 'text-[#AFAFAF]' : 'text-[#3C3C3C]'
                              }`}
                            >
                              {node.lesson.titleAr}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {/* Treasure Chest Milestone Reward at Unit End (Reference A) */}
                    <div
                      className="pt-2 flex flex-col items-center"
                      style={{
                        transform: `translateX(${getDuolingoOffset(nodes.length) * 0.55}px)`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setChestInfo({ part, earned: completed })}
                        aria-label={`مكافأة الوحدة ${partIndex + 1}`}
                        className="p-2 rounded-2xl hover:bg-[#F7F7F7] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC800]/40"
                      >
                        <TreasureChestSvg unlocked={unlocked} earned={completed} />
                      </button>
                      <span
                        className={`text-[11px] font-extrabold tabular-nums ${
                          completed ? 'text-[#E5A800]' : 'text-[#AFAFAF]'
                        }`}
                      >
                        +{part.xpBonus} XP
                      </span>
                    </div>
                  </div>
                )}
              </section>
            );
          })
        )}
      </main>

      {/* Scroll-to-current floating button (bottom-left matching Reference A) */}
      {nextLesson && !loading && (
        <button
          type="button"
          onClick={handleScrollToCurrent}
          aria-label="الانتقال إلى الدرس الحالي"
          className="fixed bottom-5 left-5 z-30 w-12 h-12 rounded-2xl bg-white border-2 border-[#E5E5E5] border-b-4 text-[#1CB0F6] hover:bg-[#F7F7F7] active:translate-y-[2px] active:border-b-2 flex items-center justify-center shadow-sm transition-all cursor-pointer"
        >
          <ArrowDown className="w-5 h-5 stroke-[2.8]" />
        </button>
      )}

      {/* Lightweight Unit Guide Modal (opened by green banner notebook button) */}
      {guidePart && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4"
          onClick={() => setGuidePart(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 text-right space-y-4 journey-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#58CC02]">دليل الوحدة</p>
                <h3 className="text-xl font-extrabold text-[#3C3C3C] mt-0.5">
                  {guidePart.titleAr}
                </h3>
                {guidePart.titleEn && (
                  <p className="text-xs font-bold text-[#AFAFAF] mt-0.5" dir="ltr">
                    {guidePart.titleEn}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setGuidePart(null)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] flex items-center justify-center text-[#777777] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {guidePart.description && (
              <p className="text-sm text-[#555555] leading-relaxed">{guidePart.description}</p>
            )}

            <div className="flex items-center gap-4 text-xs font-extrabold text-[#777777] pt-2 border-t border-[#E5E5E5] tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#E5A800]">
                <Zap className="w-4 h-4 fill-[#FFC800]" />
                مكافأة الإتمام: +{guidePart.xpBonus} XP
              </span>
            </div>

            <button
              type="button"
              onClick={() => setGuidePart(null)}
              className="w-full py-3 rounded-2xl bg-[#58CC02] hover:bg-[#61D800] text-white font-extrabold text-sm border-b-4 border-[#46A302] active:translate-y-[2px] active:border-b-2 transition-all cursor-pointer"
            >
              حسناً
            </button>
          </div>
        </div>
      )}

      {/* Lightweight Treasure Chest Info Modal */}
      {chestInfo && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4"
          onClick={() => setChestInfo(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center space-y-4 journey-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center">
              <TreasureChestSvg unlocked earned={chestInfo.earned} />
            </div>
            <h3 className="text-xl font-extrabold text-[#3C3C3C]">
              {chestInfo.earned ? 'حصلت على مكافأة الوحدة!' : 'صندوق مكافأة الوحدة'}
            </h3>
            <p className="text-sm text-[#777777] leading-relaxed">
              {chestInfo.earned
                ? `أكملت جميع دروس «${chestInfo.part.titleAr}» وحصدت +${chestInfo.part.xpBonus} XP إضافية.`
                : `أكمل جميع دروس «${chestInfo.part.titleAr}» والتحدي النهائي لفتح +${chestInfo.part.xpBonus} XP إضافية.`}
            </p>
            <button
              type="button"
              onClick={() => setChestInfo(null)}
              className="w-full py-3 rounded-2xl bg-[#58CC02] hover:bg-[#61D800] text-white font-extrabold text-sm border-b-4 border-[#46A302] cursor-pointer"
            >
              متابعة
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
