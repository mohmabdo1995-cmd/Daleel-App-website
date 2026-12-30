import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  ArrowLeft,
  Send,
  ClipboardCheck,
  FolderOpen,
  Video,
  FileText,
  BookA,
  Users,
  Megaphone,
  ChevronDown,
  Check,
  LogIn,
  Sliders,
  Zap,
  ShieldCheck,
  Calculator,
  Timer,
} from 'lucide-react';
import { ActivePage, Lecture, Subject } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { SUBJECTS_DATA } from '../data/academicContent';
import { AnnouncementItem, DEFAULT_SITE_CONFIG, FirebaseService, SiteConfig } from '../services/firebase';
import {
  FeaturedCardId,
  HomeSectionId,
  MediumCardId,
  isPageVisible,
  sanitizeFeaturedCardOrder,
  sanitizeHomeSectionOrder,
  sanitizeMediumCardOrder,
} from '../config/visibilityRegistry';
import { JourneyService } from '../services/journeyService';
import { StudentJourneyStats } from '../types/journey';
import { AdSlot } from './common/AdSlot';
import { APP_ILLUSTRATIONS } from '../assets/illustrations';
import { JourneyFeatureCard } from './dashboard/JourneyFeatureCard';

interface MainDashboardProps {
  onNavigate: (page: ActivePage) => void;
  lectureCount: number;
  upcomingCount: number;
  lectures?: Lecture[];
  siteConfig?: SiteConfig;
}

const TOTAL_JOURNEY_BASELINE = 77;

export const MainDashboard: React.FC<MainDashboardProps> = ({
  onNavigate,
  lectureCount,
  upcomingCount,
  lectures = [],
  siteConfig = DEFAULT_SITE_CONFIG,
}) => {
  const vis = siteConfig.sectionVisibility || DEFAULT_SITE_CONFIG.sectionVisibility;
  const homeSectionOrder = sanitizeHomeSectionOrder(siteConfig.homeSectionOrder);
  const featuredCardOrder = sanitizeFeaturedCardOrder(siteConfig.featuredCardOrder);
  const mediumCardOrder = sanitizeMediumCardOrder(siteConfig.mediumCardOrder);
  const {
    user,
    isAuthenticated,
    userProfile,
    preferences,
    updatePreferences,
    openAuthModal,
    openProfileModal,
  } = useAuth();

  const [availableSubjects, setAvailableSubjects] = useState<Subject[]>(SUBJECTS_DATA);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [journeyStats, setJourneyStats] = useState<StudentJourneyStats | null>(null);
  const [isSubjectsMenuOpen, setIsSubjectsMenuOpen] = useState(false);
  const subjectsPickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsubscribe = FirebaseService.subscribeSubjects((data) => {
      const active = (data || []).filter((s: Subject & { visible?: boolean }) => s.visible !== false);
      setAvailableSubjects(active.length > 0 ? active : SUBJECTS_DATA);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = FirebaseService.subscribeAnnouncements((items) => {
      setAnnouncements(items || []);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    JourneyService.loadStudentState(user?.uid ?? null)
      .then((res) => {
        if (!cancelled) setJourneyStats(res.stats);
      })
      .catch(() => {
        if (!cancelled) setJourneyStats(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  useEffect(() => {
    if (!isSubjectsMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (subjectsPickerRef.current && !subjectsPickerRef.current.contains(e.target as Node)) {
        setIsSubjectsMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSubjectsMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubjectsMenuOpen]);

  const enrolledSubjectIds = preferences.enrolledSubjects || [];
  const validSubjectIds = new Set(availableSubjects.map((s) => s.id));
  const selectedEnrolledSubjects = enrolledSubjectIds.filter((id) => validSubjectIds.has(id));
  const selectedSubjectsCount = selectedEnrolledSubjects.length;

  const formatSubjectsCountLabel = (count: number): string => {
    if (count === 0) return 'اختر موادك';
    if (count === 1) return 'مادة واحدة';
    if (count === 2) return 'مادتان';
    if (count <= 10) return `${count} مواد`;
    return `${count} مادة`;
  };

  const toggleEnrolledSubject = (subjectId: string) => {
    const exists = selectedEnrolledSubjects.includes(subjectId);
    const next = exists
      ? selectedEnrolledSubjects.filter((id) => id !== subjectId)
      : [...selectedEnrolledSubjects, subjectId].slice(0, 50);
    void updatePreferences({ enrolledSubjects: next });
  };

  const firstName = userProfile?.displayName?.split(/\s+/)[0] || '';
  const completedLessons = journeyStats?.totalCompletedLessons ?? 0;
  const totalXp = journeyStats?.totalXP ?? 0;
  const streakDays = journeyStats?.currentStreakDays ?? 0;
  const achievementsCount = journeyStats?.earnedBadgeIds?.length ?? 0;
  const completionPct = Math.min(100, Math.round((completedLessons / TOTAL_JOURNEY_BASELINE) * 100));

  const nextLecture = (() => {
    const today = new Date().toISOString().split('T')[0];
    return lectures.find((l) => l.date >= today && !l.completed) || null;
  })();

  const formatDateAr = (raw?: unknown) => {
    if (!raw) return '';
    try {
      const d =
        typeof raw === 'string' || typeof raw === 'number'
          ? new Date(raw)
          : (raw as { toDate?: () => Date }).toDate?.() || new Date();
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return '';
    }
  };

  const allUtilityShortcuts: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
    page: ActivePage;
  }> = [
    { id: 'schedule', label: 'الجدول الدراسي', icon: Calendar, tint: 'bg-[#E0EEFC] text-[#15568E]', page: 'schedule' },
    { id: 'subjects', label: 'المواد الدراسية', icon: BookOpen, tint: 'bg-[#DBF2EE] text-[#0E6D68]', page: 'subjects' },
    { id: 'dictionary', label: 'المصطلحات الطبية', icon: BookA, tint: 'bg-[#EBE7FC] text-[#4D3B9E]', page: 'dictionary' },
    { id: 'innova', label: 'جمعية INNOVA', icon: Users, tint: 'bg-[#DFF3F3] text-[#0E6D68]', page: 'innova' },
    { id: 'college', label: 'عن الكلية', icon: GraduationCap, tint: 'bg-[#FAF2DE] text-[#876214]', page: 'college' },
    { id: 'gpa', label: 'حاسبة GPA', icon: Calculator, tint: 'bg-[#FDE9E4] text-[#A84332]', page: 'gpa' },
    { id: 'pomodoro', label: 'مؤقت التركيز', icon: Timer, tint: 'bg-[#FDE6E9] text-[#A33648]', page: 'pomodoro' },
  ];
  const utilityShortcuts = allUtilityShortcuts.filter((item) => isPageVisible(item.page, vis));

  const latestAnnouncement = announcements[0];

  const showJourneyCard = vis.homeJourneyCard !== false && isPageVisible('journey', vis);
  const showMcqCard = vis.homeMcqCard !== false && isPageVisible('mcq', vis);
  const visibleFeaturedCards = featuredCardOrder.filter((id) =>
    id === 'journey' ? showJourneyCard : showMcqCard
  );

  const showResourcesCard = vis.homeResourcesCard !== false && isPageVisible('resources', vis);
  const showVideosCard = vis.homeVideosCard !== false && isPageVisible('videos', vis);
  const showArticlesCard = vis.homeArticlesCard !== false && isPageVisible('articles', vis);
  const visibleMediumCards = mediumCardOrder.filter((id) => {
    if (id === 'resources') return showResourcesCard;
    if (id === 'videos') return showVideosCard;
    return showArticlesCard;
  });

  const showLevelCard = vis.homeAcademicLevelCard !== false;
  const showAnnouncementsCard = vis.homeAnnouncementsCard !== false;
  const telegramBotHref = siteConfig.telegramBotLink || 'http://t.me/Daleelak_AlJamaei_bot';

  const renderFeaturedCard = (cardId: FeaturedCardId, isOnlyCard: boolean) => {
    if (cardId === 'journey') {
      return (
        <JourneyFeatureCard
          key="journey"
          className={isOnlyCard ? 'lg:col-span-12' : 'lg:col-span-7'}
          completionPct={completionPct}
          completedLessons={completedLessons}
          totalXp={totalXp}
          streakDays={streakDays}
          achievementsCount={achievementsCount}
          onOpenJourney={() => onNavigate('journey')}
        />
      );
    }
    return (
      <div
        key="mcq"
        onClick={() => onNavigate('mcq')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onNavigate('mcq');
        }}
        className={`${
          isOnlyCard ? 'lg:col-span-12' : 'lg:col-span-5'
        } group relative overflow-hidden rounded-3xl bg-[#EBE7FC] border border-[#D5CDF7] p-5 sm:p-7 flex flex-col justify-between gap-4 transition-all hover:shadow-md hover:border-[#6A57B8]/50 cursor-pointer`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 z-10 text-right flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4D3B9E]">
              <ClipboardCheck className="w-4 h-4" />
              <span>بنك الأسئلة MCQ</span>
            </div>
            <h2 className="text-xl font-black text-[#071A3D] leading-snug">
              اختبر مستواك قبل الامتحان
            </h2>
            <p className="text-xs sm:text-sm text-[#3F3A56] leading-relaxed">
              أسئلة اختيار من متعدد موزّعة حسب المواد والمواضيع مع تصحيح فوري وشرح علمي.
            </p>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#4D3B9E] group-hover:bg-[#3A2B7D] text-white text-xs font-extrabold transition-colors shadow-xs flex-shrink-0">
            <span>ابدأ التدريب</span>
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          </span>

          <div className="w-32 sm:w-40 h-28 sm:h-36 flex-shrink-0 flex items-center justify-center">
            <img
              src={APP_ILLUSTRATIONS.mcqMicroscope}
              alt="بنك الأسئلة الطبية"
              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 select-none"
            />
          </div>
        </div>
      </div>
    );
  };

  const renderMediumCard = (cardId: MediumCardId) => {
    if (cardId === 'resources') {
      return (
        <button
          key="resources"
          type="button"
          onClick={() => onNavigate('resources')}
          className="group text-right rounded-3xl bg-[#DFF3F3] border border-[#BCE4E4] hover:border-[#16958E]/50 p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-md cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3 w-full">
            <div className="space-y-1.5 flex-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#0E6D68]">
                <FolderOpen className="w-3.5 h-3.5" />
                <span>المصادر والمكتبة</span>
              </span>
              <h3 className="text-lg font-black text-[#071A3D] leading-snug">
                مراجع وملخصات وبوتات
              </h3>
              <p className="text-xs text-[#314455] leading-relaxed">
                كل الكتب، الأطلس الطبي، وقنوات التلجرام في مكان واحد.
              </p>
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 w-full">
            <span className="text-xs font-extrabold text-[#0E6D68] inline-flex items-center gap-1 group-hover:underline">
              <span>تصفّح المصادر</span>
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            </span>
            <img
              src={APP_ILLUSTRATIONS.studyBooks}
              alt="المصادر الدراسية"
              className="w-24 h-20 object-contain rounded-xl transition-transform duration-300 group-hover:scale-105 select-none"
            />
          </div>
        </button>
      );
    }
    if (cardId === 'videos') {
      return (
        <button
          key="videos"
          type="button"
          onClick={() => onNavigate('videos')}
          className="group text-right rounded-3xl bg-[#E0EEFC] border border-[#C1DDF8] hover:border-[#15568E]/40 p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-md cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3 w-full">
            <div className="space-y-1.5 flex-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#15568E]">
                <Video className="w-3.5 h-3.5" />
                <span>المكتبة المرئية</span>
              </span>
              <h3 className="text-lg font-black text-[#071A3D] leading-snug">
                شروحات ومحاضرات مسجّلة
              </h3>
              <p className="text-xs text-[#314455] leading-relaxed">
                فيديوهات تعليمية منتقاة لتبسيط المفاهيم الصعبة بسرعة.
              </p>
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 w-full">
            <span className="text-xs font-extrabold text-[#15568E] inline-flex items-center gap-1 group-hover:underline">
              <span>مشاهدة الآن</span>
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            </span>
            <img
              src={APP_ILLUSTRATIONS.lecturesVideo}
              alt="المكتبة المرئية والمحاضرات"
              className="w-24 h-20 object-contain rounded-xl transition-transform duration-300 group-hover:scale-105 select-none"
            />
          </div>
        </button>
      );
    }
    return (
      <button
        key="articles"
        type="button"
        onClick={() => onNavigate('articles')}
        className="group text-right rounded-3xl bg-[#FDE9E4] border border-[#F8CEC4] hover:border-[#A84332]/40 p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-md cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3 w-full">
          <div className="space-y-1.5 flex-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#A84332]">
              <Megaphone className="w-3.5 h-3.5" />
              <span>الإعلانات والمقالات</span>
            </span>
            <h3 className="text-lg font-black text-[#071A3D] leading-snug line-clamp-1">
              {latestAnnouncement ? latestAnnouncement.title : 'أخبار الكلية وأدلة الدراسة'}
            </h3>
            <p className="text-xs text-[#4A3B38] leading-relaxed line-clamp-2">
              {latestAnnouncement
                ? formatDateAr(latestAnnouncement.createdAt) || latestAnnouncement.badge || 'إعلان جديد من المنصة'
                : 'مقالات وتوجيهات أكاديمية تساعدك على التخطيط السليم.'}
            </p>
          </div>
        </div>
        <div className="flex items-end justify-between gap-2 w-full">
          <span className="text-xs font-extrabold text-[#A84332] inline-flex items-center gap-1 group-hover:underline">
            <span>عرض جميع الأخبار</span>
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
          </span>
          <img
            src={APP_ILLUSTRATIONS.announcementsMega}
            alt="الإعلانات والأخبار"
            className="w-24 h-20 object-contain rounded-xl transition-transform duration-300 group-hover:scale-105 select-none"
          />
        </div>
      </button>
    );
  };

  const renderSection = (sectionId: HomeSectionId) => {
    switch (sectionId) {
      case 'welcome':
        if (vis.homeWelcomeHeader === false) return null;
        return (
          <section key="welcome" className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
            <div className="space-y-1">
              <p className="text-xs font-extrabold text-[#16958E]">
                {isAuthenticated && userProfile?.academicYear
                  ? userProfile.academicYear
                  : 'كلية الطب — جامعة وادي النيل'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-[#071A3D] leading-tight tracking-tight">
                {firstName ? `مرحباً، ${firstName} 👋` : 'مرحباً بك في دليلك الجامعي'}
              </h1>
              <p className="text-xs sm:text-sm text-[#5C6F7E] max-w-xl leading-relaxed">
                {isAuthenticated
                  ? 'لنواصل رحلتك نحو التميّز الأكاديمي ومتابعة مقرراتك وتدريباتك اليومية.'
                  : 'منصتك الجامعية الشاملة للمقررات، بنك الأسئلة، الجداول، والمحاضرات التفاعلية.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {nextLecture && isPageVisible('schedule', vis) && (
                <button
                  type="button"
                  onClick={() => onNavigate('schedule')}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#FAF2DE] border border-[#EDE0BA] hover:border-[#D7C186] text-right transition-colors cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-white text-[#876214] flex items-center justify-center flex-shrink-0 shadow-xs">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-[#876214]">المحاضرة القادمة</p>
                    <p className="text-xs font-extrabold text-[#071A3D] truncate max-w-[170px]">
                      {nextLecture.title}
                    </p>
                    <p className="text-[10px] font-mono tabular-nums text-[#5C6F7E]">
                      {nextLecture.time} · {nextLecture.hall || nextLecture.subject}
                    </p>
                  </div>
                </button>
              )}

              {!isAuthenticated && vis.authButton !== false && (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="h-11 px-4 rounded-2xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <LogIn className="w-4 h-4 text-[#BCEBFF]" />
                  <span>تسجيل الدخول</span>
                </button>
              )}
            </div>
          </section>
        );

      case 'featured':
        if (vis.homeFeaturedCards === false || visibleFeaturedCards.length === 0) return null;
        return (
          <section key="featured" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            {visibleFeaturedCards.map((cardId) =>
              renderFeaturedCard(cardId, visibleFeaturedCards.length === 1)
            )}
          </section>
        );

      case 'ad_mid_1':
        if (vis.homeAdSlots === false) return null;
        return <AdSlot key="ad_mid_1" slotId="home_mid_1" slotIndex={1} />;

      case 'medium_cards': {
        if (vis.homeMediumCards === false || visibleMediumCards.length === 0) return null;
        const gridCols =
          visibleMediumCards.length === 1
            ? 'grid-cols-1'
            : visibleMediumCards.length === 2
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1 md:grid-cols-3';
        return (
          <section key="medium_cards" className={`grid ${gridCols} gap-4 sm:gap-5`}>
            {visibleMediumCards.map((cardId) => renderMediumCard(cardId))}
          </section>
        );
      }

      case 'quick_tools':
        if (vis.homeQuickToolsStrip === false || utilityShortcuts.length === 0) return null;
        return (
          <section key="quick_tools" className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-sm font-black text-[#071A3D] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#16958E]" />
                <span>أدوات وروابط سريعة</span>
              </h2>
              {isPageVisible('subjects', vis) && (
                <button
                  type="button"
                  onClick={() => onNavigate('subjects')}
                  className="text-xs font-bold text-[#16958E] hover:underline cursor-pointer"
                >
                  استعراض المواد
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {utilityShortcuts.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.page)}
                    className="app-card px-3 py-3 flex items-center gap-2.5 hover:border-[#16958E]/50 transition-all text-right cursor-pointer"
                  >
                    <div className={`w-9 h-9 rounded-xl ${item.tint} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-extrabold text-[#071A3D] leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );

      case 'level_and_announcements':
        if (!showLevelCard && !showAnnouncementsCard) return null;
        return (
          <section key="level_and_announcements" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            {showLevelCard && (
              <div className={`${showAnnouncementsCard ? 'lg:col-span-5' : 'lg:col-span-12'} app-card p-5 space-y-4`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black text-[#071A3D]">مستواك الدراسي</h2>
                  {isAuthenticated && userProfile ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16958E]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>متزامن</span>
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F6FAFB] border border-[#E3EDF0]">
                  <div className="w-10 h-10 rounded-xl bg-[#DBF2EE] text-[#0E6D68] flex items-center justify-center flex-shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#071A3D] truncate">
                      {userProfile?.academicYear || 'طالب طب — جامعة وادي النيل'}
                    </p>
                    <p className="text-[11px] text-[#5C6F7E] tabular-nums mt-0.5">
                      {upcomingCount > 0 ? `${upcomingCount} محاضرة قادمة` : `${lectureCount} محاضرة مسجّلة`}
                    </p>
                  </div>
                </div>

                <div ref={subjectsPickerRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsSubjectsMenuOpen((prev) => !prev)}
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#DCECEF] hover:border-[#16958E] text-xs font-bold text-[#071A3D] flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span>المواد الحالية: {formatSubjectsCountLabel(selectedSubjectsCount)}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isSubjectsMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isSubjectsMenuOpen && (
                    <div className="absolute right-0 left-0 bottom-full mb-2 bg-white border border-[#E3EDF0] rounded-2xl shadow-xl p-2 z-40 max-h-60 overflow-y-auto">
                      {availableSubjects.map((sub) => {
                        const selected = selectedEnrolledSubjects.includes(sub.id);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => toggleEnrolledSubject(sub.id)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-right cursor-pointer transition-colors ${
                              selected ? 'bg-[#EAF7F7] text-[#0B5A5F]' : 'hover:bg-[#F6FAFB] text-[#071A3D]'
                            }`}
                          >
                            <span className="truncate">{sub.nameAr}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-[#16958E] flex-shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {vis.authButton !== false && (
                    isAuthenticated && userProfile ? (
                      <button
                        type="button"
                        onClick={openProfileModal}
                        className="flex-1 h-10 rounded-xl bg-[#F1F6F8] hover:bg-[#E3EDF0] text-[#071A3D] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sliders className="w-3.5 h-3.5 text-[#16958E]" />
                        <span>تفضيلاتي وحسابي</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openAuthModal('signup')}
                        className="flex-1 h-10 rounded-xl bg-[#F1F6F8] hover:bg-[#E3EDF0] text-[#071A3D] text-xs font-bold cursor-pointer"
                      >
                        إنشاء حساب مجاني
                      </button>
                    )
                  )}
                  {vis.telegramCard !== false && (
                    <a
                      href={telegramBotHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 px-3.5 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      title="بوت التلجرام الرسمي"
                    >
                      <Send className="w-3.5 h-3.5 rotate-180 text-[#BCEBFF]" />
                      <span>بوت</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {showAnnouncementsCard && (
              <div className={`${showLevelCard ? 'lg:col-span-7' : 'lg:col-span-12'} app-card p-5 flex flex-col`}>
                <div className="flex items-center justify-between pb-3 border-b border-[#EEF4F6]">
                  <h2 className="text-sm font-black text-[#071A3D] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#A84332]" />
                    <span>آخر الإعلانات والتنبيهات</span>
                  </h2>
                  {isPageVisible('articles', vis) && (
                    <button
                      type="button"
                      onClick={() => onNavigate('articles')}
                      className="text-xs font-bold text-[#16958E] hover:underline cursor-pointer"
                    >
                      عرض الكل
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[#EEF4F6] flex-1">
                  {announcements.length > 0 ? (
                    announcements.slice(0, 3).map((ann) => (
                      <button
                        key={ann.id}
                        type="button"
                        onClick={() => {
                          if (isPageVisible('articles', vis)) onNavigate('articles');
                        }}
                        className={`w-full py-3.5 text-right hover:bg-[#F6FAFB] -mx-2 px-2 rounded-xl transition-colors flex items-start gap-3 ${
                          isPageVisible('articles', vis) ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-[#FDE9E4] text-[#A84332] flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Megaphone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-[#071A3D] leading-snug line-clamp-2">
                            {ann.title}
                          </p>
                          <p className="text-[11px] text-[#5C6F7E] mt-1">
                            {formatDateAr(ann.createdAt) || ann.badge || 'إعلان المنصة'}
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="py-10 text-center text-xs text-[#5C6F7E]">
                      لا توجد إعلانات جديدة حالياً. تابع قسم المقالات للاطلاع على آخر المستجدات.
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        );

      case 'ad_mid_2':
        if (vis.homeAdSlots === false) return null;
        return <AdSlot key="ad_mid_2" slotId="home_mid_2" slotIndex={2} />;

      default:
        return null;
    }
  };

  return (
    <div className="max-w-[1400px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6">
      {homeSectionOrder.map((secId) => renderSection(secId))}
    </div>
  );
};
