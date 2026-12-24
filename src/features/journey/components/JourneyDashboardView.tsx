import React from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Flame,
  GraduationCap,
  Lock,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  JourneyAcademicYear,
  JourneyAchievementDefinition,
  JourneySubject,
  StudentJourneyLessonProgress,
  StudentJourneyStats,
} from '../../../types/journey';
import { JOURNEY_ACHIEVEMENTS, JOURNEY_STRINGS } from '../journeyStrings';
import { EnoCharacter } from './EnoCharacter';

interface JourneyDashboardViewProps {
  years: JourneyAcademicYear[];
  selectedYearId: string;
  onSelectYear: (yearId: string) => void;
  subjects: JourneySubject[];
  loadingYears: boolean;
  loadingSubjects: boolean;
  stats: StudentJourneyStats;
  progressByLessonId: Record<string, StudentJourneyLessonProgress | undefined>;
  isGuest: boolean;
  studentName?: string;
  onBackToPlatform: () => void;
  onOpenSubject: (subject: JourneySubject) => void;
  onContinueLearning: () => void;
  onRequestSignIn?: () => void;
  onRefresh?: () => void;
  errorMessage?: string | null;
}

function AchievementIcon({
  icon,
  className,
}: {
  icon: JourneyAchievementDefinition['icon'];
  className?: string;
}) {
  switch (icon) {
    case 'award':
      return <Award className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'target':
      return <Target className={className} />;
    default:
      return <Star className={className} />;
  }
}

export const JourneyDashboardView: React.FC<JourneyDashboardViewProps> = ({
  years,
  selectedYearId,
  onSelectYear,
  subjects,
  loadingYears,
  loadingSubjects,
  stats,
  progressByLessonId,
  isGuest,
  studentName,
  onBackToPlatform,
  onOpenSubject,
  onContinueLearning,
  onRequestSignIn,
  errorMessage,
}) => {
  const selectedYear = years.find((y) => y.id === selectedYearId) || years[0] || null;
  const earnedSet = new Set(stats.earnedAchievementIds || []);
  const lastSubject = stats.lastSubjectId
    ? subjects.find((s) => s.id === stats.lastSubjectId) || null
    : null;
  const continueSubject = lastSubject || subjects[0] || null;

  return (
    <div dir="rtl" className="min-h-screen bg-white text-[#3C3C3C] pb-20">
      {/* Minimal Single-Row Top Bar matching Duolingo Cleanliness */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b-2 border-[#E5E5E5]">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToPlatform}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-extrabold text-[#777777] hover:text-[#3C3C3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
            <span>{JOURNEY_STRINGS.backToDashboard}</span>
          </button>

          <div className="flex items-center gap-4 text-sm font-extrabold tabular-nums shrink-0">
            <span
              className={`inline-flex items-center gap-1 ${
                stats.currentStreak > 0 ? 'text-[#FF9600]' : 'text-[#AFAFAF]'
              }`}
              title="السلسلة اليومية"
            >
              <Flame
                className={`w-5 h-5 ${
                  stats.currentStreak > 0
                    ? 'fill-[#FF9600]'
                    : 'fill-[#E5E5E5] text-[#CECECE]'
                }`}
              />
              {stats.currentStreak}
            </span>

            <span className="inline-flex items-center gap-1 text-[#1CB0F6]" title="نقاط XP">
              <Zap className="w-5 h-5 fill-[#1CB0F6]" />
              {stats.totalXp}
            </span>

            <span className="hidden sm:inline-flex items-center gap-1 text-[#58CC02]" title="الدروس المكتملة">
              <Star className="w-4 h-4 fill-[#58CC02]" />
              {stats.lessonsCompletedCount}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-8">
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-[#FFDFE0] border-2 border-[#FF4B4B] text-[#B81D1D] text-sm font-bold">
            {errorMessage}
          </div>
        )}

        {/* Hero Greeting with Official ENO 3D Character */}
        <section className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7 pb-6 border-b-2 border-[#F0F0F0]">
          <EnoCharacter mood="happy" size="lg" />

          <div className="flex-1 text-center sm:text-right space-y-3 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3C3C3C] leading-tight">
              {studentName ? `أهلاً ${studentName}!` : 'مرحباً بك في رحلتك في الطب'}
            </h1>
            <p className="text-sm sm:text-base text-[#777777] leading-relaxed max-w-xl mx-auto sm:mx-0">
              تعلّم مفاهيم الطب خطوة بخطوة مع <span className="font-extrabold text-[#16958E]">إينو</span> عبر تحديات سريعة من صح أو خطأ ومراجعة ذكية لأخطائك.
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
              {continueSubject && (
                <button
                  type="button"
                  onClick={onContinueLearning}
                  className="px-7 py-3.5 rounded-2xl bg-[#58CC02] hover:bg-[#61D800] text-white font-extrabold text-sm sm:text-base border-b-4 border-[#46A302] active:translate-y-[2px] active:border-b-2 transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {stats.lastLessonId
                      ? `متابعة: ${continueSubject.nameAr}`
                      : `ابدأ: ${continueSubject.nameAr}`}
                  </span>
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {isGuest && onRequestSignIn && (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="px-5 py-3.5 rounded-2xl bg-white hover:bg-[#F7F7F7] text-[#1CB0F6] font-extrabold text-sm border-2 border-[#E5E5E5] border-b-4 active:translate-y-[2px] active:border-b-2 transition-all cursor-pointer"
                >
                  تسجيل الدخول لحفظ تقدمك
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Academic Year Selector */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-extrabold text-[#3C3C3C]">
            اختر السنة الدراسية
          </h2>

          {loadingYears ? (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-12 w-28 rounded-2xl bg-[#E5E5E5] animate-pulse shrink-0"
                />
              ))}
            </div>
          ) : years.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#E5E5E5] p-8 text-center space-y-2">
              <p className="text-base font-extrabold text-[#3C3C3C]">
                {JOURNEY_STRINGS.emptyYearsTitle}
              </p>
              <p className="text-sm text-[#777777]">{JOURNEY_STRINGS.emptyYearsDesc}</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {years.map((year) => {
                const active = selectedYear?.id === year.id;
                return (
                  <button
                    key={year.id}
                    type="button"
                    onClick={() => onSelectYear(year.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-extrabold border-2 border-b-4 transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#DDF4FF] border-[#1CB0F6] text-[#1899D6]'
                        : 'bg-white border-[#E5E5E5] text-[#777777] hover:bg-[#F7F7F7]'
                    }`}
                  >
                    {year.nameAr}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Subjects List — Clean Duolingo Course Cards */}
        {years.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[#3C3C3C]">
                مواد {selectedYear?.nameAr || ''}
              </h2>
              {subjects.length > 0 && (
                <span className="text-xs font-bold text-[#AFAFAF] tabular-nums">
                  {subjects.length} مواد
                </span>
              )}
            </div>

            {loadingSubjects ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-44 rounded-2xl bg-[#E5E5E5] animate-pulse" />
                ))}
              </div>
            ) : subjects.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#E5E5E5] p-8 text-center space-y-2">
                <div className="flex justify-center">
                  <EnoCharacter mood="locked" size="sm" />
                </div>
                <p className="text-base font-extrabold text-[#3C3C3C]">
                  {JOURNEY_STRINGS.emptySubjectsTitle}
                </p>
                <p className="text-sm text-[#777777] max-w-sm mx-auto">
                  {JOURNEY_STRINGS.emptySubjectsDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.map((subject) => {
                  const completedCount = (
                    Object.values(progressByLessonId) as Array<
                      StudentJourneyLessonProgress | undefined
                    >
                  ).filter(
                    (p) => p && p.subjectId === subject.id && p.status === 'completed'
                  ).length;
                  const totalLessons = Math.max(0, subject.lessonsCount || 0);
                  const pct =
                    totalLessons > 0
                      ? Math.min(100, Math.round((completedCount / totalLessons) * 100))
                      : 0;
                  const subjectXp = stats.subjectXp?.[subject.id] || 0;

                  return (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => onOpenSubject(subject)}
                      className="group rounded-2xl bg-white border-2 border-[#E5E5E5] border-b-4 hover:border-[#58CC02] p-5 text-right transition-all active:translate-y-[2px] active:border-b-2 flex flex-col justify-between gap-4 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-[#58CC02]/15 text-[#58CC02] flex items-center justify-center shrink-0 overflow-hidden">
                            {subject.coverImage ? (
                              <img
                                src={subject.coverImage}
                                alt={subject.nameAr}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <BookOpen className="w-6 h-6" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-extrabold text-[#3C3C3C] group-hover:text-[#46A302] transition-colors truncate">
                              {subject.nameAr}
                            </h3>
                            <p
                              className="text-xs font-bold text-[#AFAFAF] truncate"
                              dir="ltr"
                            >
                              {subject.nameEn}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 w-full">
                        <div className="flex items-center justify-between text-xs font-extrabold text-[#777777] tabular-nums">
                          <span>
                            {completedCount}/{totalLessons} دروس
                          </span>
                          <span className="text-[#1CB0F6]">{subjectXp} XP</span>
                        </div>
                        <div className="w-full h-3.5 rounded-full bg-[#E5E5E5] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#58CC02] relative transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          >
                            {pct > 8 && (
                              <span className="absolute top-0.5 inset-x-1.5 h-1 rounded-full bg-white/35" />
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Quiet Achievements Strip */}
        <section className="space-y-3 pt-4 border-t-2 border-[#F0F0F0]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#3C3C3C]">الإنجازات</h2>
            <span className="text-xs font-bold text-[#AFAFAF] tabular-nums">
              {stats.earnedAchievementIds.length}/{JOURNEY_ACHIEVEMENTS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {JOURNEY_ACHIEVEMENTS.map((ach) => {
              const unlocked = earnedSet.has(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 ${
                    unlocked
                      ? 'bg-[#D7FFB8]/45 border-[#58CC02]/40'
                      : 'bg-white border-[#E5E5E5] opacity-70'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      unlocked
                        ? 'bg-[#58CC02] text-white'
                        : 'bg-[#E5E5E5] text-[#AFAFAF]'
                    }`}
                  >
                    {unlocked ? (
                      <AchievementIcon icon={ach.icon} className="w-5 h-5" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#3C3C3C] truncate">
                      {ach.titleAr}
                    </p>
                    <p className="text-[11px] text-[#777777] leading-snug line-clamp-2">
                      {ach.descriptionAr}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
