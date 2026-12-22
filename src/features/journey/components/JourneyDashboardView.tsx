import React from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  Lock,
  Play,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserCheck,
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

function AchievementIcon({ icon, className }: { icon: JourneyAchievementDefinition['icon']; className?: string }) {
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={className} />;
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

  // Compute overall published lesson counts for visible subjects
  const totalVisibleLessons = subjects.reduce((sum, s) => sum + Math.max(0, s.lessonsCount || 0), 0);
  const completedInVisibleSubjects = subjects.reduce((sum, s) => {
    const count = (Object.values(progressByLessonId) as Array<StudentJourneyLessonProgress | undefined>).filter(
      (p) => p && p.subjectId === s.id && p.status === 'completed'
    ).length;
    return sum + count;
  }, 0);
  const overallProgressPercent =
    totalVisibleLessons > 0
      ? Math.min(100, Math.round((completedInVisibleSubjects / totalVisibleLessons) * 100))
      : stats.lessonsCompletedCount > 0
      ? 100
      : 0;

  const recentCompleted = (
    Object.values(progressByLessonId) as Array<StudentJourneyLessonProgress | undefined>
  )
    .filter((p): p is StudentJourneyLessonProgress => Boolean(p && p.status === 'completed'))
    .sort((a, b) => (b.completedAt || b.updatedAt).localeCompare(a.completedAt || a.updatedAt))
    .slice(0, 4);

  const lastSubject = stats.lastSubjectId
    ? subjects.find((s) => s.id === stats.lastSubjectId) || null
    : null;
  const fallbackSubject = subjects[0] || null;
  const continueSubject = lastSubject || fallbackSubject;
  const earnedSet = new Set(stats.earnedAchievementIds || []);

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6FAFB] text-[#071A3D] pb-16">
      {/* Top Light Hero Banner */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-7">
          {/* Back row */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <button
              type="button"
              onClick={onBackToPlatform}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#071A3D]/75 hover:text-[#16958E] transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                <ChevronLeft className="w-4 h-4 rotate-180" />
              </span>
              <span>{JOURNEY_STRINGS.backToDashboard}</span>
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#BCEBFF]/45 text-[#071A3D] border border-[#16958E]/20">
              <Compass className="w-3.5 h-3.5 text-[#16958E]" />
              <span dir="ltr">{JOURNEY_STRINGS.tagline}</span>
            </span>
          </div>

          {/* Hero Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16958E]/10 text-[#16958E] text-xs font-extrabold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{JOURNEY_STRINGS.brandEn}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#071A3D] leading-tight">
                {JOURNEY_STRINGS.brandTitle}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                {studentName ? (
                  <>
                    أهلاً بك يا <span className="font-bold text-[#071A3D]">{studentName}</span> —{' '}
                  </>
                ) : null}
                {JOURNEY_STRINGS.subtitle}
              </p>

              {/* Guest Local-Only Banner */}
              {isGuest && (
                <div className="mt-4 p-3.5 rounded-2xl bg-[#BCEBFF]/30 border border-[#16958E]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shrink-0 border border-[#16958E]/20">
                      <UserCheck className="w-4 h-4 text-[#16958E]" />
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-[#071A3D]">
                        {JOURNEY_STRINGS.guestNoticeTitle}{' '}
                        <span className="text-[10px] font-bold text-[#16958E] mr-1">
                          ({JOURNEY_STRINGS.guestLocalBadge})
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                        {JOURNEY_STRINGS.guestNoticeDesc}
                      </p>
                    </div>
                  </div>
                  {onRequestSignIn && (
                    <button
                      type="button"
                      onClick={onRequestSignIn}
                      className="shrink-0 px-4 py-2 rounded-xl bg-[#071A3D] hover:bg-[#0d285a] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      تسجيل الدخول
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Continue Learning Spotlight Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white border-2 border-[#16958E]/25 p-5 shadow-[0_12px_32px_rgba(7,26,61,0.06)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-extrabold text-[#16958E] flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {JOURNEY_STRINGS.continueLearning}
                  </span>
                  {selectedYear && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {selectedYear.nameAr}
                    </span>
                  )}
                </div>

                {continueSubject ? (
                  <>
                    <h2 className="text-lg font-extrabold text-[#071A3D] leading-snug">
                      {continueSubject.nameAr}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {continueSubject.description || continueSubject.nameEn}
                    </p>
                    <button
                      type="button"
                      onClick={onContinueLearning}
                      className="mt-4 w-full py-3 rounded-2xl bg-[#16958E] hover:bg-[#127b75] active:scale-[0.99] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_4px_0_#0f6d68] transition-all cursor-pointer"
                    >
                      <span>{stats.lastLessonId ? JOURNEY_STRINGS.continueLearning : JOURNEY_STRINGS.startLearning}</span>
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <div className="py-3 text-center">
                    <p className="text-sm font-bold text-[#071A3D]">مسارك جاهز للبدء</p>
                    <p className="text-xs text-slate-500 mt-1">
                      اختر سنة دراسية ومادة منشورة لبدء رحلتك التعليمية.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Card Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6">
            <div className="rounded-2xl bg-[#F6FAFB] border border-slate-200/80 p-3.5 sm:p-4 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-500">نقاط الخبرة XP</p>
                <p className="text-lg sm:text-xl font-extrabold text-[#071A3D] truncate">
                  {stats.totalXp.toLocaleString('en-US')}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F6FAFB] border border-slate-200/80 p-3.5 sm:p-4 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-500">السلسلة اليومية</p>
                <p className="text-lg sm:text-xl font-extrabold text-[#071A3D] truncate">
                  {stats.currentStreak} <span className="text-xs font-bold text-slate-500">يوم</span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F6FAFB] border border-slate-200/80 p-3.5 sm:p-4 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#BCEBFF]/60 text-[#16958E] flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-500">تقدم السنة الحالية</p>
                <p className="text-lg sm:text-xl font-extrabold text-[#071A3D] truncate">
                  {overallProgressPercent}%
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F6FAFB] border border-slate-200/80 p-3.5 sm:p-4 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-[#071A3D] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-500">الإنجازات المكتسبة</p>
                <p className="text-lg sm:text-xl font-extrabold text-[#071A3D] truncate">
                  {stats.earnedAchievementIds.length}
                  <span className="text-xs font-bold text-slate-400">/{JOURNEY_ACHIEVEMENTS.length}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 space-y-8">
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold">
            {errorMessage}
          </div>
        )}

        {/* Academic Year Selector */}
        <section>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#071A3D] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#16958E]" />
              <span>اختر السنة الدراسية</span>
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {years.length > 0 ? `${years.length} سنوات متاحة` : ''}
            </span>
          </div>

          {loadingYears ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-16 rounded-2xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : years.length === 0 ? (
            <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-8 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#BCEBFF]/45 text-[#16958E] flex items-center justify-center mb-3">
                <GraduationCap className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-[#071A3D]">
                {JOURNEY_STRINGS.emptyYearsTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
                {JOURNEY_STRINGS.emptyYearsDesc}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {years.map((year) => {
                const isSelected = selectedYear?.id === year.id;
                return (
                  <button
                    key={year.id}
                    type="button"
                    onClick={() => onSelectYear(year.id)}
                    className={`p-3 rounded-2xl text-right border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#071A3D] border-[#071A3D] text-white shadow-[0_4px_0_#041024]'
                        : 'bg-white border-slate-200 text-[#071A3D] hover:border-[#16958E]/60 hover:bg-[#BCEBFF]/15'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-extrabold block ${
                        isSelected ? 'text-[#BCEBFF]' : 'text-[#16958E]'
                      }`}
                    >
                      {year.nameEn}
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold block mt-0.5 truncate">
                      {year.nameAr}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Subjects Grid */}
        {years.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#071A3D] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#16958E]" />
                <span>مواد {selectedYear?.nameAr || 'السنة المختارة'}</span>
              </h2>
              <span className="text-xs text-slate-500 font-semibold">
                {subjects.length > 0 ? `${subjects.length} مادة منشورة` : ''}
              </span>
            </div>

            {loadingSubjects ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-56 rounded-3xl bg-white border border-slate-200 animate-pulse" />
                ))}
              </div>
            ) : subjects.length === 0 ? (
              <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-8 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="text-base font-extrabold text-[#071A3D]">
                  {JOURNEY_STRINGS.emptySubjectsTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
                  {JOURNEY_STRINGS.emptySubjectsDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.map((subject) => {
                  const completedCount = (
                    Object.values(progressByLessonId) as Array<StudentJourneyLessonProgress | undefined>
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
                      className="group rounded-3xl bg-white border border-slate-200/90 hover:border-[#16958E] overflow-hidden text-right shadow-[0_6px_20px_rgba(7,26,61,0.04)] hover:shadow-[0_12px_28px_rgba(22,149,142,0.12)] transition-all flex flex-col cursor-pointer"
                    >
                      {/* Cover */}
                      <div className="relative h-32 w-full bg-gradient-to-bl from-[#BCEBFF]/65 via-white to-[#16958E]/15 overflow-hidden border-b border-slate-100">
                        {subject.coverImage ? (
                          <img
                            src={subject.coverImage}
                            alt={subject.nameAr}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="w-14 h-14 rounded-2xl bg-white border border-[#16958E]/20 shadow-sm flex items-center justify-center text-[#16958E]">
                              <BookOpen className="w-7 h-7" />
                            </div>
                          </div>
                        )}
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 border border-slate-200/80 text-[10px] font-extrabold text-[#071A3D] flex items-center gap-1">
                          <Zap className="w-3 h-3 text-amber-500 fill-current" />
                          {subjectXp} XP
                        </span>
                      </div>

                      {/* Body */}
                      <div className="p-4 flex-1 flex flex-col justify-between w-full">
                        <div>
                          <p className="text-[10px] font-bold text-[#16958E] tracking-wide" dir="ltr">
                            {subject.nameEn}
                          </p>
                          <h3 className="text-base font-extrabold text-[#071A3D] mt-0.5 group-hover:text-[#16958E] transition-colors">
                            {subject.nameAr}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {subject.description || 'مسار تعلّم تفاعلي متدرج عبر وحدات ودروس المادة.'}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1.5">
                            <span className="inline-flex items-center gap-1">
                              <Layers className="w-3.5 h-3.5 text-[#16958E]" />
                              {subject.partsCount || 0} وحدات • {totalLessons} دروس
                            </span>
                            <span className="text-[#071A3D] font-extrabold">{pct}%</span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-l from-[#16958E] to-[#0ea5a0] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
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

        {/* Recently Completed & Achievements Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Recently Completed */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 p-5">
            <h3 className="text-base font-extrabold text-[#071A3D] flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-[#16958E]" />
              <span>آخر الدروس المكتملة</span>
            </h3>

            {recentCompleted.length === 0 ? (
              <div className="py-7 text-center rounded-2xl bg-[#F6FAFB] border border-dashed border-slate-200">
                <p className="text-xs font-bold text-slate-500">لم تُكمل أي درس بعد</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  ابدأ بأول محطة في مسارك لتظهر إنجازاتك هنا.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentCompleted.map((item) => (
                  <div
                    key={item.lessonId}
                    className="p-3 rounded-2xl bg-[#F6FAFB] border border-slate-100 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#16958E]/15 text-[#16958E] flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#071A3D] truncate">
                          {item.lessonTitleAr || item.lessonId}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {item.completedAt ? item.completedAt.slice(0, 10) : 'مكتمل'}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-extrabold text-amber-600 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-full">
                      +{item.earnedXp} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 p-5">
            <h3 className="text-base font-extrabold text-[#071A3D] flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>شارات وإنجازات الرحلة</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {JOURNEY_ACHIEVEMENTS.map((ach) => {
                const unlocked = earnedSet.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-2xl border flex items-start gap-3 transition-all ${
                      unlocked
                        ? 'bg-[#BCEBFF]/15 border-[#16958E]/35'
                        : 'bg-slate-50 border-slate-200/80 opacity-75'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        unlocked
                          ? `bg-gradient-to-br ${ach.color} text-white shadow-sm`
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {unlocked ? (
                        <AchievementIcon icon={ach.icon} className="w-5 h-5" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#071A3D] flex items-center gap-1.5">
                        <span className="truncate">{ach.titleAr}</span>
                        {unlocked && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#16958E] text-white shrink-0">
                            مكتسبة
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        {ach.descriptionAr}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Academic integrity footer note */}
        <p className="text-center text-[11px] text-slate-400 leading-relaxed max-w-2xl mx-auto">
          {JOURNEY_STRINGS.noAcademicFakeNotice}
        </p>
      </div>
    </div>
  );
};
