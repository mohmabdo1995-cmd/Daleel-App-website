import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowRight, EyeOff } from 'lucide-react';
import { ActivePage, AdSlotId, SubjectId } from './types';
import { NotificationService } from './services/notifications';
import {
  FirebaseService,
  SiteConfig,
  DEFAULT_SITE_CONFIG,
  FIRESTORE_QUOTA_UPGRADE_URL,
} from './services/firebase';
import { FIRESTORE_QUOTA_AR_MESSAGE } from './services/userAccount';
import { AdminAuthService, AdminAuthSnapshot } from './services/adminAuth';
import { useAuth } from './contexts/AuthContext';
import {
  NavRouteState,
  NavModalType,
  parseRouteFromLocation,
  buildUrlFromRoute,
  saveScrollPosition,
  getSavedScrollPosition,
  persistActiveSessionSnapshot,
  createNavEntryId,
  isSameNavDestination,
  isValidNavRouteState,
  restoreScrollOffset,
} from './services/navigationState';
import { AppShell } from './components/shell/AppShell';
import { Footer } from './components/Footer';
import { LandingHero } from './components/LandingHero';
import { MainDashboard } from './components/MainDashboard';
import { CollegeInfoSection } from './components/CollegeInfoSection';
import { SubjectsSection } from './components/SubjectsSection';
import { ScheduleSection } from './components/ScheduleSection';
import { StudyResourcesSection } from './components/StudyResourcesSection';
import { GpaCalculatorModal } from './components/GpaCalculatorModal';
import { PomodoroTimerModal } from './components/PomodoroTimerModal';
import { GpaCalculatorPage } from './components/GpaCalculatorPage';
import { FocusTimerPage } from './components/FocusTimerPage';
import { isPageVisible } from './config/visibilityRegistry';
import { PwaInstallPrompt } from './components/PwaInstallPrompt';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { AdminDashboardLayout } from './components/admin/AdminDashboardLayout';
import { ArticlesSection } from './components/ArticlesSection';
import { VideoLibrarySection } from './components/VideoLibrarySection';
import { NewsTickerBar } from './components/NewsTickerBar';
import { UserAuthModal } from './components/auth/UserAuthModal';
import { UserProfileModal } from './components/auth/UserProfileModal';
import { MedicalDictionarySection } from './components/MedicalDictionarySection';
import { InnovaAssociationSection } from './components/InnovaAssociationSection';
import { McqBankSection } from './features/mcq/McqBankSection';
import { DaleelakJourneySection } from './features/journey/DaleelakJourneySection';
import { AdsProvider } from './contexts/AdsContext';
import { AdSlot } from './components/common/AdSlot';
import { DesignExplorationLab } from './features/designLab/DesignExplorationLab';

export default function App() {
  const {
    lectures,
    syncError,
    clearSyncError,
    isAuthModalOpen,
    isProfileModalOpen,
    openAuthModal,
    closeAuthModal,
    openProfileModal,
    closeProfileModal,
  } = useAuth();
  const lecturesRef = useRef(lectures);

  useEffect(() => {
    lecturesRef.current = lectures;
  }, [lectures]);

  // Persistent History-API-backed Navigation State
  const [navState, setNavState] = useState<NavRouteState>(() => parseRouteFromLocation());
  const currentNavRef = useRef<NavRouteState>(navState);
  const cancelScrollRestoreRef = useRef<(() => void) | null>(null);
  const isHandlingPopStateRef = useRef<boolean>(false);

  const activePage = navState.page;
  const selectedSubjectId = navState.subjectId;
  const activeArticleId = navState.articleId;
  const activeVideoId = navState.videoId;
  const activeTermId = navState.termId;
  const activeInnovaContentId = navState.innovaContentId;

  // Real-time Firestore Site Config
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);

  // Hidden Admin State synchronized with URL, History & Persistent Firebase Auth
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => Boolean(navState.isAdmin));
  const [adminAuthState, setAdminAuthState] = useState<AdminAuthSnapshot>({
    checking: true,
    isAuthenticated: false,
    email: null,
    uid: null,
    verifiedBy: null,
    error: null,
  });

  const isDesignLabUrl = () => {
    if (typeof window === 'undefined') return false;
    if (window.location.hash === '#design-lab') return true;
    const params = new URLSearchParams(window.location.search);
    return params.get('design-lab') === '1';
  };

  const [isDesignLabOpen, setIsDesignLabOpen] = useState<boolean>(isDesignLabUrl);

  useEffect(() => {
    const syncLabUrl = () => {
      setIsDesignLabOpen(isDesignLabUrl());
    };
    window.addEventListener('hashchange', syncLabUrl);
    window.addEventListener('popstate', syncLabUrl);
    return () => {
      window.removeEventListener('hashchange', syncLabUrl);
      window.removeEventListener('popstate', syncLabUrl);
    };
  }, []);

  const closeDesignLab = useCallback(() => {
    setIsDesignLabOpen(false);
    try {
      const params = new URLSearchParams(window.location.search);
      params.delete('design-lab');
      const qs = params.toString();
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${qs ? `?${qs}` : ''}`
      );
    } catch {
      // ignore sandboxed history errors
    }
  }, []);

  useEffect(() => {
    const unsubscribe = AdminAuthService.subscribeAdminAuthState((snapshot) => {
      setAdminAuthState(snapshot);
    });
    return () => unsubscribe();
  }, []);

  // App-level Modals
  const [isGpaOpen, setIsGpaOpen] = useState(navState.modal === 'gpa');
  const [isPomodoroOpen, setIsPomodoroOpen] = useState(navState.modal === 'pomodoro');
  const [openScheduleAddModal, setOpenScheduleAddModal] = useState(false);

  // Keep currentNavRef always up to date
  useEffect(() => {
    currentNavRef.current = navState;
    persistActiveSessionSnapshot(navState);
  }, [navState]);

  const flushCurrentScrollIntoHistory = useCallback(() => {
    if (typeof window === 'undefined') return;
    const current = currentNavRef.current;
    // Never overwrite destination scroll with 0 when navigating back on a modal-less layer unintentionally
    const currentY = window.scrollY;
    const updated: NavRouteState = {
      ...current,
      scrollY: currentY,
    };
    currentNavRef.current = updated;
    saveScrollPosition(updated, currentY);
    persistActiveSessionSnapshot(updated);
    try {
      window.history.replaceState(updated, '', window.location.href);
    } catch {
      // ignore sandboxed history errors
    }
  }, []);

  const navigateTo = useCallback(
    (
      page: ActivePage,
      options?: {
        subjectId?: SubjectId;
        articleId?: string;
        videoId?: string;
        termId?: string;
        innovaContentId?: string;
        modal?: NavModalType;
        isAdmin?: boolean;
        replace?: boolean;
        preserveScroll?: boolean;
      }
    ) => {
      const current = currentNavRef.current;
      const targetSubjectId =
        options && 'subjectId' in options
          ? options.subjectId
          : page === 'subject-detail'
          ? current.subjectId
          : undefined;
      const targetArticleId =
        options && 'articleId' in options
          ? options.articleId
          : page === 'articles'
          ? options.articleId
          : undefined;
      const targetVideoId =
        options && 'videoId' in options
          ? options.videoId
          : page === 'videos'
          ? options.videoId
          : undefined;
      const targetTermId =
        options && 'termId' in options
          ? options.termId
          : page === 'dictionary'
          ? options.termId
          : undefined;
      const targetInnovaContentId =
        options && 'innovaContentId' in options
          ? options.innovaContentId
          : page === 'innova'
          ? options?.innovaContentId
          : undefined;
      const targetModal: NavModalType = options && 'modal' in options ? (options.modal ?? null) : null;
      const targetIsAdmin = options?.isAdmin ?? false;

      if (
        !options?.replace &&
        isSameNavDestination(current, {
          page,
          subjectId: targetSubjectId,
          articleId: targetArticleId,
          videoId: targetVideoId,
          termId: targetTermId,
          innovaContentId: targetInnovaContentId,
          modal: targetModal,
          isAdmin: targetIsAdmin,
        })
      ) {
        return;
      }

      // Persist scroll position of the view we are leaving
      const currentScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
      if (!options?.replace) {
        const prevUpdated: NavRouteState = {
          ...current,
          scrollY: currentScrollY,
        };
        saveScrollPosition(prevUpdated, currentScrollY);
        try {
          window.history.replaceState(prevUpdated, '', window.location.href);
        } catch {
          // ignore
        }
      }

      const isTopLevelPageSwitch =
        current.page !== page ||
        current.subjectId !== targetSubjectId ||
        Boolean(current.isAdmin) !== Boolean(targetIsAdmin);

      const nextState: NavRouteState = {
        __daleelakNav: true,
        entryId: options?.replace ? current.entryId : createNavEntryId(),
        index: options?.replace ? current.index : current.index + 1,
        page,
        subjectId: targetSubjectId,
        articleId: targetArticleId,
        videoId: targetVideoId,
        termId: targetTermId,
        innovaContentId: targetInnovaContentId,
        modal: targetModal,
        isAdmin: targetIsAdmin,
        scrollY: options?.preserveScroll ? currentScrollY : 0,
        timestamp: Date.now(),
      };

      const nextUrl = buildUrlFromRoute(nextState);
      currentNavRef.current = nextState;
      setNavState(nextState);
      setIsAdminRoute(Boolean(targetIsAdmin));
      persistActiveSessionSnapshot(nextState);

      try {
        if (options?.replace) {
          window.history.replaceState(nextState, '', nextUrl);
        } else {
          window.history.pushState(nextState, '', nextUrl);
        }
      } catch {
        // ignore
      }

      if (isTopLevelPageSwitch && !options?.preserveScroll && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  // Smart back helper shared by section back buttons & browser back
  const goBackInHistory = useCallback(
    (fallbackPage: ActivePage = 'main') => {
      if (typeof window !== 'undefined' && currentNavRef.current.index > 0) {
        window.history.back();
        return;
      }
      navigateTo(fallbackPage);
    },
    [navigateTo]
  );

  // Sync browser History API, Scroll Restoration, Admin path, and OS/WebView lifecycle events
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Take explicit deterministic control of scroll restoration after React renders
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Ensure base history entry carries valid NavRouteState and sync URL if restored from session
    const initial = currentNavRef.current;
    try {
      window.history.replaceState(initial, '', buildUrlFromRoute(initial));
    } catch {
      // ignore
    }
    if (initial.scrollY > 0) {
      cancelScrollRestoreRef.current?.();
      cancelScrollRestoreRef.current = restoreScrollOffset(initial.scrollY);
    }

    const syncAdminFromUrl = (): boolean => {
      const pathname = window.location.pathname;
      const hash = window.location.hash;
      const adminActive = pathname === '/admin' || hash === '#admin';
      setIsAdminRoute(adminActive);
      return adminActive;
    };

    const handlePopState = (event: PopStateEvent) => {
      isHandlingPopStateRef.current = true;
      const adminActive = syncAdminFromUrl();

      let next: NavRouteState;
      if (isValidNavRouteState(event.state)) {
        next = { ...event.state, isAdmin: adminActive || event.state.isAdmin };
      } else {
        next = parseRouteFromLocation();
      }

      currentNavRef.current = next;
      setNavState(next);
      setIsAdminRoute(Boolean(next.isAdmin || adminActive));
      persistActiveSessionSnapshot(next);

      // Synchronize open modal overlays with popped history entry
      setIsGpaOpen(next.modal === 'gpa');
      setIsPomodoroOpen(next.modal === 'pomodoro');

      if (next.modal === 'auth') {
        openAuthModal('login');
      } else {
        closeAuthModal();
      }

      if (next.modal === 'profile') {
        openProfileModal();
      } else {
        closeProfileModal();
      }

      // Restore exact scroll offset of the destination history entry after DOM paints
      const targetScroll = getSavedScrollPosition(next);
      cancelScrollRestoreRef.current?.();
      cancelScrollRestoreRef.current = restoreScrollOffset(targetScroll);

      window.setTimeout(() => {
        isHandlingPopStateRef.current = false;
      }, 60);
    };

    const handleHashChange = () => {
      const adminActive = syncAdminFromUrl();
      const updated: NavRouteState = {
        ...currentNavRef.current,
        isAdmin: adminActive,
      };
      currentNavRef.current = updated;
      setNavState(updated);
      persistActiveSessionSnapshot(updated);
    };

    // Throttled scroll tracking so Back/Home/Process-Kill always know exact scrollY
    let scrollTimer: number | null = null;
    const handleScroll = () => {
      if (scrollTimer !== null) return;
      scrollTimer = window.setTimeout(() => {
        scrollTimer = null;
        flushCurrentScrollIntoHistory();
      }, 120);
    };

    const handleVisibilityOrHide = () => {
      if (document.visibilityState === 'hidden') {
        flushCurrentScrollIntoHistory();
      }
    };

    const handlePageHide = () => {
      flushCurrentScrollIntoHistory();
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      // If restored from mobile bfcache on Home/Recent Apps return, re-sync scroll cleanly without reloading
      if (event.persisted) {
        const targetScroll = getSavedScrollPosition(currentNavRef.current);
        if (targetScroll > 0) {
          cancelScrollRestoreRef.current?.();
          cancelScrollRestoreRef.current = restoreScrollOffset(targetScroll);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityOrHide);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      if (scrollTimer !== null) clearTimeout(scrollTimer);
      cancelScrollRestoreRef.current?.();
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityOrHide);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [
    flushCurrentScrollIntoHistory,
    openAuthModal,
    closeAuthModal,
    openProfileModal,
    closeProfileModal,
  ]);

  // Keep AuthContext-driven modals (AuthModal & ProfileModal) synchronized with History API
  // so Android Back closes the modal smoothly instead of jumping away from the page.
  useEffect(() => {
    if (isHandlingPopStateRef.current) return;
    const current = currentNavRef.current;

    if (isAuthModalOpen && current.modal !== 'auth') {
      navigateTo(current.page, {
        subjectId: current.subjectId,
        articleId: current.articleId,
        videoId: current.videoId,
        modal: 'auth',
        preserveScroll: true,
      });
    } else if (!isAuthModalOpen && current.modal === 'auth') {
      // Clear modal marker in-place so OAuth completion never fires history.back() unexpectedly
      const cleared: NavRouteState = { ...current, modal: null };
      currentNavRef.current = cleared;
      setNavState(cleared);
      persistActiveSessionSnapshot(cleared);
      try {
        window.history.replaceState(cleared, '', buildUrlFromRoute(cleared));
      } catch {
        // ignore
      }
    }
  }, [isAuthModalOpen, navigateTo]);

  useEffect(() => {
    if (isHandlingPopStateRef.current) return;
    const current = currentNavRef.current;

    if (isProfileModalOpen && current.modal !== 'profile') {
      navigateTo(current.page, {
        subjectId: current.subjectId,
        articleId: current.articleId,
        videoId: current.videoId,
        modal: 'profile',
        preserveScroll: true,
      });
    } else if (!isProfileModalOpen && current.modal === 'profile') {
      const cleared: NavRouteState = { ...current, modal: null };
      currentNavRef.current = cleared;
      setNavState(cleared);
      persistActiveSessionSnapshot(cleared);
      try {
        window.history.replaceState(cleared, '', buildUrlFromRoute(cleared));
      } catch {
        // ignore
      }
    }
  }, [isProfileModalOpen, navigateTo]);

  // Real-time Firestore Site Configuration Subscription
  useEffect(() => {
    const unsubscribe = FirebaseService.subscribeSiteConfig((config) => {
      setSiteConfig(config);
    });
    return () => unsubscribe();
  }, []);

  // Start Notification Scheduler & dismiss Splash on Mount
  useEffect(() => {
    NotificationService.startScheduler(() => lecturesRef.current);

    const splashTimer = setTimeout(() => {
      const dismiss = (window as unknown as { __dismissSplash?: () => void }).__dismissSplash;
      if (typeof dismiss === 'function') {
        dismiss();
      } else {
        const splash = document.getElementById('app-splash');
        if (splash) {
          document.body.classList.add('app-mounted');
          splash.classList.add('splash-fade-out');
          setTimeout(() => splash.remove(), 480);
        }
      }
    }, 80);

    return () => {
      clearTimeout(splashTimer);
      NotificationService.stopScheduler();
    };
  }, []);

  const handleNavigate = useCallback(
    (page: ActivePage, subjectId?: SubjectId) => {
      navigateTo(page, { subjectId });
    },
    [navigateTo]
  );

  const handleOpenGpa = useCallback(() => {
    const currentVis = siteConfig.sectionVisibility || DEFAULT_SITE_CONFIG.sectionVisibility;
    if (currentVis.gpaCalculator === false) return;
    setIsGpaOpen(true);
    const current = currentNavRef.current;
    navigateTo(current.page, {
      subjectId: current.subjectId,
      articleId: current.articleId,
      videoId: current.videoId,
      modal: 'gpa',
      preserveScroll: true,
    });
  }, [navigateTo, siteConfig.sectionVisibility]);

  const handleCloseGpa = useCallback(() => {
    setIsGpaOpen(false);
    if (currentNavRef.current.modal === 'gpa' && currentNavRef.current.index > 0) {
      window.history.back();
    } else if (currentNavRef.current.modal === 'gpa') {
      navigateTo(currentNavRef.current.page, {
        subjectId: currentNavRef.current.subjectId,
        modal: null,
        replace: true,
        preserveScroll: true,
      });
    }
  }, [navigateTo]);

  const handleOpenPomodoro = useCallback(() => {
    const currentVis = siteConfig.sectionVisibility || DEFAULT_SITE_CONFIG.sectionVisibility;
    if (currentVis.pomodoroTimer === false) return;
    setIsPomodoroOpen(true);
    const current = currentNavRef.current;
    navigateTo(current.page, {
      subjectId: current.subjectId,
      articleId: current.articleId,
      videoId: current.videoId,
      modal: 'pomodoro',
      preserveScroll: true,
    });
  }, [navigateTo, siteConfig.sectionVisibility]);

  const handleClosePomodoro = useCallback(() => {
    setIsPomodoroOpen(false);
    if (currentNavRef.current.modal === 'pomodoro' && currentNavRef.current.index > 0) {
      window.history.back();
    } else if (currentNavRef.current.modal === 'pomodoro') {
      navigateTo(currentNavRef.current.page, {
        subjectId: currentNavRef.current.subjectId,
        modal: null,
        replace: true,
        preserveScroll: true,
      });
    }
  }, [navigateTo]);

  const exitAdminView = useCallback(() => {
    setIsAdminRoute(false);
    if (currentNavRef.current.index > 0) {
      window.history.back();
    } else {
      navigateTo('main', { isAdmin: false, replace: true });
    }
  }, [navigateTo]);

  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingCount = lectures.filter((l) => l.date >= todayStr && !l.completed).length;

  // 1. If user is on /admin route and checking persistent Firebase session -> Wait gracefully
  if (isAdminRoute && adminAuthState.checking) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center bg-slate-100 dark:bg-[#071A3D] text-[#071A3D] dark:text-white font-cairo p-6"
        dir="rtl"
      >
        <div className="w-12 h-12 rounded-2xl border-4 border-[#16958E]/30 border-t-[#16958E] animate-spin mb-4" />
        <p className="text-sm font-extrabold font-tajawal">جاري التحقق من جلسة المشرف...</p>
        <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">استعادة الجلسة الموثّقة عبر Firebase</p>
      </div>
    );
  }

  // 2. If user is on /admin route and verified -> Render Full Admin Dashboard
  if (isAdminRoute && adminAuthState.isAuthenticated) {
    return (
      <AdminDashboardLayout
        adminEmail={adminAuthState.email}
        onCloseAdmin={exitAdminView}
      />
    );
  }

  // 3. If user is on /admin route but not authenticated -> Render Verified Admin Login Screen
  if (isAdminRoute && !adminAuthState.isAuthenticated) {
    return (
      <AdminLoginModal
        currentSignedInEmail={adminAuthState.email}
        authErrorMessage={adminAuthState.error}
        onSuccess={() => {
          setAdminAuthState((prev) => ({
            ...prev,
            checking: false,
            isAuthenticated: true,
            error: null,
          }));
        }}
        onCancel={exitAdminView}
      />
    );
  }

  // 3. Public Web App view (No admin links visible to visitors)
  const vis = siteConfig.sectionVisibility || DEFAULT_SITE_CONFIG.sectionVisibility;

  const currentPageAllowed = isPageVisible(activePage, vis);

  const topAdSlotId: AdSlotId | null = (() => {
    if (!currentPageAllowed) return null;
    switch (activePage) {
      case 'landing':
        return vis.heroSection !== false ? 'landing_top' : null;
      case 'main':
        return vis.homeAdSlots !== false ? 'home_top' : null;
      case 'college':
        return vis.collegeInfoSection !== false ? 'college_top' : null;
      case 'subjects':
        return vis.subjectsSection !== false ? 'subjects_top' : null;
      case 'subject-detail':
        return vis.subjectsSection !== false ? 'subject_detail_top' : null;
      case 'resources':
        return vis.resourcesSection !== false ? 'resources_top' : null;
      case 'schedule':
        return vis.scheduleSection !== false ? 'schedule_top' : null;
      case 'articles':
        return vis.articlesSection !== false ? 'articles_top' : null;
      case 'dictionary':
        return vis.medicalDictionarySection !== false ? 'dictionary_top' : null;
      case 'videos':
        return vis.videosSection !== false ? 'videos_top' : null;
      case 'innova':
        return vis.innovaSection !== false ? 'innova_top' : null;
      default:
        return null;
    }
  })();

  // Full-screen welcoming Splash Screen (Reference Image 1)
  if (activePage === 'landing' && vis.heroSection !== false) {
    return (
      <AdsProvider>
        <LandingHero
          onEnter={() => handleNavigate('main')}
          onOpenInnova={() => handleNavigate('innova')}
          onNavigate={(p) => handleNavigate(p)}
          siteConfig={siteConfig}
        />
        <UserAuthModal />
        <UserProfileModal />
        {vis.pwaInstallPrompt !== false && <PwaInstallPrompt />}
        {isDesignLabOpen && <DesignExplorationLab onExit={closeDesignLab} />}
      </AdsProvider>
    );
  }

  return (
    <AdsProvider>
    <AppShell
      activePage={activePage}
      onNavigate={(p, subId) => handleNavigate(p, subId)}
      onOpenGpa={handleOpenGpa}
      onOpenPomodoro={handleOpenPomodoro}
      onOpenAddLecture={() => {
        setOpenScheduleAddModal(true);
        handleNavigate('schedule');
      }}
      sectionVisibility={vis}
      lectures={lectures}
      upcomingCount={upcomingCount}
      siteTitle={siteConfig.siteTitle || 'دليلك الجامعي'}
      telegramBotLink={siteConfig.telegramBotLink || 'http://t.me/Daleelak_AlJamaei_bot'}
      mobileNavConfig={siteConfig.mobileNavConfig}
    >
      {/* Breaking News Ticker Bar directly under Top Bar */}
      <NewsTickerBar
        siteConfig={siteConfig}
        onNavigate={(p) => handleNavigate(p)}
      />

      {/* Mandatory Top-of-Page Advertising Slot directly below NewsTickerBar */}
      {topAdSlotId && (
        <AdSlot
          key={`top-${activePage}`}
          slotId={topAdSlotId}
          slotIndex={0}
          priority="high"
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6"
        />
      )}

      {syncError && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100 text-xs font-bold flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span>{syncError}</span>
              {syncError === FIRESTORE_QUOTA_AR_MESSAGE && (
                <a
                  href={FIRESTORE_QUOTA_UPGRADE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 text-[#16958E] dark:text-[#BCEBFF] hover:opacity-80"
                >
                  إدارة الحصة / ترقية الخطة في Firebase
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={clearSyncError}
              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-100 text-[11px] font-bold cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      {/* Main Content Render */}
      <main className="flex-1">
        {!currentPageAllowed && activePage !== 'landing' ? (
          <div className="max-w-lg mx-auto px-4 py-16 text-center">
            <div className="app-card p-8 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F1F6F8] text-[#5C6F7E] flex items-center justify-center">
                <EyeOff className="w-7 h-7" />
              </div>
              <h1 className="text-lg font-black text-[#071A3D]">
                هذا القسم غير متاح حالياً
              </h1>
              <p className="text-xs sm:text-sm text-[#5C6F7E] leading-relaxed">
                تم إخفاء هذه الصفحة مؤقتاً من قبل إدارة المنصة. يمكنك العودة إلى الصفحة الرئيسية ومتابعة بقية الخدمات المتاحة.
              </p>
              <button
                type="button"
                onClick={() => navigateTo('main', { replace: true })}
                className="h-11 px-6 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة للرئيسية</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {(activePage === 'landing' && vis.heroSection === false) || activePage === 'main' ? (
              <MainDashboard
                onNavigate={(p) => handleNavigate(p)}
                lectureCount={lectures.length}
                upcomingCount={upcomingCount}
                lectures={lectures}
                siteConfig={siteConfig}
              />
            ) : null}

            {activePage === 'college' && vis.collegeInfoSection !== false && (
              <CollegeInfoSection
                onBack={() => goBackInHistory('main')}
                onNavigateToSubjects={() => handleNavigate('subjects')}
              />
            )}

            {(activePage === 'subjects' || activePage === 'subject-detail') &&
              vis.subjectsSection !== false && (
                <SubjectsSection
                  onBack={() => goBackInHistory('main')}
                  initialSelectedId={selectedSubjectId}
                  onSelectSubject={(subId) => navigateTo('subject-detail', { subjectId: subId })}
                  onBackFromSubject={() => {
                    if (currentNavRef.current.index > 0) {
                      window.history.back();
                    } else {
                      navigateTo('subjects', { subjectId: undefined });
                    }
                  }}
                />
              )}

            {activePage === 'schedule' && vis.scheduleSection !== false && (
              <ScheduleSection
                onBack={() => goBackInHistory('main')}
                openAddModalInitially={openScheduleAddModal}
                onConsumeInitialModal={() => setOpenScheduleAddModal(false)}
              />
            )}

            {activePage === 'resources' && vis.resourcesSection !== false && (
              <StudyResourcesSection
                onBack={() => goBackInHistory('main')}
                onNavigateToSubject={(subId) =>
                  navigateTo('subject-detail', { subjectId: subId as SubjectId })
                }
              />
            )}

            {activePage === 'articles' && vis.articlesSection !== false && (
              <ArticlesSection
                onBack={() => goBackInHistory('main')}
                selectedArticleId={activeArticleId}
                onSelectArticle={(artId) =>
                  navigateTo('articles', { articleId: artId, preserveScroll: true })
                }
                onCloseArticle={() => {
                  if (currentNavRef.current.index > 0 && currentNavRef.current.articleId) {
                    window.history.back();
                  } else {
                    navigateTo('articles', { articleId: undefined, replace: true, preserveScroll: true });
                  }
                }}
              />
            )}

            {activePage === 'videos' && vis.videosSection !== false && (
              <VideoLibrarySection
                onBack={() => goBackInHistory('main')}
                selectedVideoId={activeVideoId}
                onSelectVideo={(vidId) =>
                  navigateTo('videos', { videoId: vidId, preserveScroll: true })
                }
                onCloseVideo={() => {
                  if (currentNavRef.current.index > 0 && currentNavRef.current.videoId) {
                    window.history.back();
                  } else {
                    navigateTo('videos', { videoId: undefined, replace: true, preserveScroll: true });
                  }
                }}
              />
            )}

            {activePage === 'dictionary' && vis.medicalDictionarySection !== false && (
              <MedicalDictionarySection
                onBack={() => goBackInHistory('main')}
                selectedTermId={activeTermId}
                onSelectTerm={(termId) =>
                  navigateTo('dictionary', { termId, preserveScroll: true })
                }
                onCloseTerm={() => {
                  if (currentNavRef.current.index > 0 && currentNavRef.current.termId) {
                    window.history.back();
                  } else {
                    navigateTo('dictionary', { termId: undefined, replace: true, preserveScroll: true });
                  }
                }}
              />
            )}

            {activePage === 'innova' && vis.innovaSection !== false && (
              <InnovaAssociationSection
                onBack={() => goBackInHistory('main')}
                selectedContentId={activeInnovaContentId}
                onSelectContent={(contentId) =>
                  navigateTo('innova', { innovaContentId: contentId, preserveScroll: true })
                }
                onCloseContent={() => {
                  if (currentNavRef.current.index > 0 && currentNavRef.current.innovaContentId) {
                    window.history.back();
                  } else {
                    navigateTo('innova', { innovaContentId: undefined, replace: true, preserveScroll: true });
                  }
                }}
              />
            )}

            {activePage === 'mcq' && vis.mcqSection !== false && (
              <McqBankSection onBack={() => goBackInHistory('main')} />
            )}

            {activePage === 'journey' && vis.journeySection !== false && (
              <DaleelakJourneySection
                onBackToPlatform={() => goBackInHistory('main')}
                onRequestSignIn={() => openAuthModal('login')}
              />
            )}

            {activePage === 'gpa' && vis.gpaCalculator !== false && (
              <GpaCalculatorPage onBack={() => goBackInHistory('main')} />
            )}

            {activePage === 'pomodoro' && vis.pomodoroTimer !== false && (
              <FocusTimerPage onBack={() => goBackInHistory('main')} />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      {vis.contactFooter !== false && (
        <Footer
          onNavigate={(p) => handleNavigate(p)}
          sectionVisibility={vis}
          telegramBotLink={siteConfig.telegramBotLink}
        />
      )}
    </AppShell>

      {/* Modals & Tools */}
      {vis.gpaCalculator !== false && (
        <GpaCalculatorModal isOpen={isGpaOpen} onClose={handleCloseGpa} />
      )}
      {vis.pomodoroTimer !== false && (
        <PomodoroTimerModal isOpen={isPomodoroOpen} onClose={handleClosePomodoro} />
      )}

      {/* User Auth & Account Profile Modals */}
      <UserAuthModal />
      <UserProfileModal />

      {/* PWA Install Prompt */}
      {vis.pwaInstallPrompt !== false && <PwaInstallPrompt />}

      {isDesignLabOpen && <DesignExplorationLab onExit={closeDesignLab} />}
    </AdsProvider>
  );
}
