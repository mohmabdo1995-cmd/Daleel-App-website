import React from 'react';
import { ArrowLeft, Compass, Flame, Star, Trophy } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '../../assets/illustrations';

interface JourneyFeatureCardProps {
  completionPct: number;
  completedLessons: number;
  totalXp: number;
  streakDays: number;
  achievementsCount: number;
  onOpenJourney: () => void;
}

interface JourneyStatisticsColumnProps {
  completionPct: number;
  completedLessons: number;
  totalXp: number;
  streakDays: number;
  achievementsCount: number;
}

const JourneyStatisticsColumn: React.FC<JourneyStatisticsColumnProps> = ({
  completionPct,
  completedLessons,
  totalXp,
  streakDays,
  achievementsCount,
}) => {
  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (completionPct / 100) * ringCircumference;

  return (
    <div
      aria-label="إحصائيات رحلتك في الطب"
      className="flex flex-col gap-2.5 min-w-0 justify-center"
    >
      {/* 1. Completion Rate */}
      <div className="bg-white/90 backdrop-blur-xs border border-white/80 rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(14,109,104,0.06)]">
        <div className="min-w-0 text-right">
          <p className="text-[11px] font-bold text-[#49636E] leading-tight truncate">
            معدل الإكمال
          </p>
          <p className="text-base sm:text-lg font-black font-mono tabular-nums text-[#071A3D] leading-tight mt-0.5">
            {completionPct}%
          </p>
        </div>
        <svg width="38" height="38" viewBox="0 0 38 38" className="-rotate-90 flex-shrink-0">
          <circle cx="19" cy="19" r={ringRadius} fill="none" stroke="#E2F1EF" strokeWidth="4" />
          <circle
            cx="19"
            cy="19"
            r={ringRadius}
            fill="none"
            stroke="#16958E"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
          />
        </svg>
      </div>

      {/* 2. Experience Points (XP) */}
      <div className="bg-white/90 backdrop-blur-xs border border-white/80 rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(14,109,104,0.06)]">
        <div className="min-w-0 text-right">
          <p className="text-[11px] font-bold text-[#49636E] leading-tight truncate">
            نقاط الخبرة
          </p>
          <p className="text-base sm:text-lg font-black font-mono tabular-nums text-[#071A3D] leading-tight mt-0.5 truncate">
            {totalXp.toLocaleString('en')}
            <span className="text-[10px] font-bold text-slate-400 mr-1">XP</span>
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-[#FAF2DE] text-amber-500 flex items-center justify-center flex-shrink-0">
          <Star className="w-4 h-4 fill-amber-400" />
        </div>
      </div>

      {/* 3. Learning Streak */}
      <div className="bg-white/90 backdrop-blur-xs border border-white/80 rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(14,109,104,0.06)]">
        <div className="min-w-0 text-right">
          <p className="text-[11px] font-bold text-[#49636E] leading-tight truncate">
            سلسلة التعلّم
          </p>
          <p className="text-base sm:text-lg font-black font-mono tabular-nums text-[#071A3D] leading-tight mt-0.5 truncate">
            {streakDays}
            <span className="text-[10px] font-bold text-[#49636E] mr-1">يوم</span>
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-[#FDE9E4] text-orange-500 flex items-center justify-center flex-shrink-0">
          <Flame className="w-4 h-4" />
        </div>
      </div>

      {/* 4. Achievements */}
      <div className="bg-white/90 backdrop-blur-xs border border-white/80 rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(14,109,104,0.06)]">
        <div className="min-w-0 text-right">
          <p className="text-[11px] font-bold text-[#49636E] leading-tight truncate">
            إنجازاتك
          </p>
          <p className="text-base sm:text-lg font-black font-mono tabular-nums text-[#071A3D] leading-tight mt-0.5">
            {achievementsCount || completedLessons}
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-[#EBE7FC] text-[#4D3B9E] flex items-center justify-center flex-shrink-0">
          <Trophy className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

const JourneyRobotIllustration: React.FC = () => (
  <div className="flex items-center justify-center min-w-0 h-full min-h-[190px] sm:min-h-[220px]">
    <img
      src={APP_ILLUSTRATIONS.journeyInnova}
      alt="رحلتك في الطب مع روبوت إنوفا"
      className="w-full max-w-[210px] sm:max-w-[235px] h-auto max-h-[240px] object-contain transition-transform duration-300 group-hover:scale-105 select-none"
    />
  </div>
);

export const JourneyFeatureCard: React.FC<JourneyFeatureCardProps> = ({
  completionPct,
  completedLessons,
  totalXp,
  streakDays,
  achievementsCount,
  onOpenJourney,
}) => {
  return (
    <div
      onClick={onOpenJourney}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenJourney();
        }
      }}
      className="lg:col-span-7 group relative rounded-3xl bg-[#DBF2EE] border border-[#BFE5DF] p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-5 transition-all hover:shadow-md hover:border-[#16958E]/50 cursor-pointer"
    >
      {/* Top Area: Header, Description, Progress Bar, and Primary CTA */}
      <div className="space-y-3 text-right">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0E6D68]">
            <Compass className="w-4 h-4" />
            <span>رحلتك في الطب</span>
          </div>
          <span className="font-mono tabular-nums text-xs font-extrabold text-[#0E6D68]">
            {completionPct}% · {completedLessons} درس
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-[#071A3D] leading-snug">
          تعلّم تفاعلي متدرّج مع رفيقك INNOVA
        </h2>

        <p className="text-xs sm:text-sm text-[#314455] leading-relaxed max-w-xl">
          13 نمطاً من التحديات الطبية، مراجعة ذكية للأخطاء، ونقاط خبرة تحفّزك على الاستمرار يومياً.
        </p>

        {/* Real Progress Bar + Action */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#314455]">تقدّمك الحالي</span>
              <span className="font-mono tabular-nums text-[#071A3D]">
                {completionPct}% · {completedLessons} درس
              </span>
            </div>
            <div className="h-2.5 w-full bg-white/85 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#16958E] rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <span className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-[#071A3D] group-hover:bg-[#16958E] text-white text-xs font-extrabold transition-colors shadow-xs flex-shrink-0">
            <span>متابعة الرحلة</span>
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          </span>
        </div>
      </div>

      {/* Bottom Two-Column Area inside the SAME card (RTL):
          First child (Visual RIGHT / Blue Box): 4 Vertical Statistics
          Second child (Visual LEFT / White Box): Seamless Transparent INNOVA Robot */}
      <div className="grid grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 sm:gap-5 pt-1">
        <JourneyStatisticsColumn
          completionPct={completionPct}
          completedLessons={completedLessons}
          totalXp={totalXp}
          streakDays={streakDays}
          achievementsCount={achievementsCount}
        />
        <JourneyRobotIllustration />
      </div>
    </div>
  );
};
