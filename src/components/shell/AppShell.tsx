import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Home,
  Compass,
  ClipboardCheck,
  BookOpen,
  FolderOpen,
  Calendar,
  BookA,
  Video,
  FileText,
  GraduationCap,
  Users,
  Calculator,
  Timer,
  Search,
  Bell,
  User,
  LogIn,
  Menu,
  X,
  Download,
  PackageCheck,
  Send,
  Settings,
  Megaphone,
  ChevronLeft,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { ActivePage, Lecture } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { AnnouncementItem, FirebaseService, SectionVisibility } from '../../services/firebase';
import { SUBJECTS_DATA } from '../../data/academicContent';
import {
  MobileNavItemConfig,
  NAV_DESTINATION_MAP,
  getNavIconComponent,
  sanitizeMobileNavConfig,
} from '../../config/navigationCatalog';
import { isDestinationVisible, isPageVisible } from '../../config/visibilityRegistry';
import {
  FloatingNavigationCapsule,
  ResolvedCapsuleNavItem,
} from './FloatingNavigationCapsule';

interface AppShellProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, subjectId?: string) => void;
  onOpenGpa: () => void;
  onOpenPomodoro: () => void;
  onOpenAddLecture: () => void;
  sectionVisibility: SectionVisibility;
  lectures: Lecture[];
  upcomingCount: number;
  siteTitle?: string;
  telegramBotLink?: string;
  mobileNavConfig?: MobileNavItemConfig[];
  children: React.ReactNode;
}

interface NavDestination {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  page?: ActivePage;
  action?: () => void;
  visible?: boolean;
  group: 'primary' | 'academic' | 'community' | 'tools';
}

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onNavigate,
  onOpenGpa,
  onOpenPomodoro,
  sectionVisibility,
  lectures,
  upcomingCount,
  siteTitle = 'دليلك الجامعي',
  telegramBotLink = 'http://t.me/Daleelak_AlJamaei_bot',
  mobileNavConfig,
  children,
}) => {
  const { isAuthenticated, authLoading, userProfile, openAuthModal, openProfileModal } = useAuth();
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [lastSeenAnnCount, setLastSeenAnnCount] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('daleelak_seen_ann_count') || '0');
    } catch {
      return 0;
    }
  });

  const searchRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const downloadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsubscribe = FirebaseService.subscribeAnnouncements((items) => {
      setAnnouncements(items || []);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setIsSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setIsNotificationsOpen(false);
      }
      if (downloadRef.current && !downloadRef.current.contains(target)) {
        setIsDownloadOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsNotificationsOpen(false);
        setIsMoreOpen(false);
        setIsDownloadOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const unreadCount = Math.max(0, announcements.length - lastSeenAnnCount);
  const badgeTotal = unreadCount + (upcomingCount > 0 ? 1 : 0);

  const openNotifications = () => {
    const next = !isNotificationsOpen;
    setIsNotificationsOpen(next);
    setIsMoreOpen(false);
    if (next) {
      setLastSeenAnnCount(announcements.length);
      try {
        localStorage.setItem('daleelak_seen_ann_count', String(announcements.length));
      } catch {
        // ignore
      }
    }
  };

  const firstName = userProfile?.displayName?.split(/\s+/)[0] || 'حسابي';

  const destinations: NavDestination[] = useMemo(
    () => [
      { id: 'main', label: 'الرئيسية', icon: Home, page: 'main', visible: true, group: 'primary' },
      { id: 'journey', label: 'رحلتك في الطب', icon: Compass, page: 'journey', visible: sectionVisibility.journeySection !== false, group: 'primary' },
      { id: 'mcq', label: 'بنك الأسئلة', icon: ClipboardCheck, page: 'mcq', visible: sectionVisibility.mcqSection !== false, group: 'primary' },
      { id: 'schedule', label: 'الجدول الدراسي', icon: Calendar, page: 'schedule', visible: sectionVisibility.scheduleSection !== false, group: 'primary' },
      { id: 'subjects', label: 'المواد الدراسية', icon: BookOpen, page: 'subjects', visible: sectionVisibility.subjectsSection !== false, group: 'academic' },
      { id: 'resources', label: 'المصادر والمكتبة', icon: FolderOpen, page: 'resources', visible: sectionVisibility.resourcesSection !== false, group: 'academic' },
      { id: 'videos', label: 'المكتبة المرئية', icon: Video, page: 'videos', visible: sectionVisibility.videosSection !== false, group: 'academic' },
      { id: 'dictionary', label: 'المصطلحات الطبية', icon: BookA, page: 'dictionary', visible: sectionVisibility.medicalDictionarySection !== false, group: 'academic' },
      { id: 'articles', label: 'المقالات والأخبار', icon: FileText, page: 'articles', visible: sectionVisibility.articlesSection !== false, group: 'community' },
      { id: 'college', label: 'عن الكلية', icon: GraduationCap, page: 'college', visible: sectionVisibility.collegeInfoSection !== false, group: 'community' },
      { id: 'innova', label: 'جمعية INNOVA', icon: Users, page: 'innova', visible: sectionVisibility.innovaSection !== false, group: 'community' },
      { id: 'gpa', label: 'حاسبة المعدل GPA', icon: Calculator, page: 'gpa', visible: sectionVisibility.gpaCalculator !== false, group: 'tools' },
      { id: 'pomodoro', label: 'مؤقت التركيز', icon: Timer, page: 'pomodoro', visible: sectionVisibility.pomodoroTimer !== false, group: 'tools' },
      {
        id: 'settings',
        label: isAuthenticated ? 'حسابي وتفضيلاتي' : 'تسجيل الدخول',
        icon: isAuthenticated ? Settings : LogIn,
        action: () => (isAuthenticated ? openProfileModal() : openAuthModal('login')),
        visible: sectionVisibility.authButton !== false,
        group: 'tools',
      },
    ],
    [sectionVisibility, isAuthenticated, openProfileModal, openAuthModal]
  );

  const visibleDestinations = useMemo(
    () => destinations.filter((d) => d.visible !== false),
    [destinations]
  );

  const isNavActive = (item: NavDestination) => {
    if (!item.page) return false;
    if (item.page === 'main') return activePage === 'main' || activePage === 'landing';
    if (item.page === 'subjects') return activePage === 'subjects' || activePage === 'subject-detail';
    return activePage === item.page;
  };

  const handleDestinationClick = (item: NavDestination) => {
    setIsMoreOpen(false);
    if (item.action) {
      item.action();
      return;
    }
    if (item.page) {
      onNavigate(item.page);
    }
  };

  // Global Quick Search Results (live across navigation destinations + real subjects + announcements)
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; title: string; subtitle: string; onClick: () => void }> = [];

    for (const d of visibleDestinations) {
      if (d.label.toLowerCase().includes(q)) {
        results.push({
          id: `nav-${d.id}`,
          title: d.label,
          subtitle: 'قسم أو أداة في المنصة',
          onClick: () => {
            setSearchQuery('');
            setIsSearchOpen(false);
            handleDestinationClick(d);
          },
        });
      }
    }

    if (isPageVisible('subjects', sectionVisibility)) {
      for (const sub of SUBJECTS_DATA) {
        if (sub.nameAr.toLowerCase().includes(q) || sub.nameEn.toLowerCase().includes(q)) {
          results.push({
            id: `sub-${sub.id}`,
            title: `${sub.nameAr} (${sub.nameEn})`,
            subtitle: 'مقرر دراسي',
            onClick: () => {
              setSearchQuery('');
              setIsSearchOpen(false);
              onNavigate('subject-detail', sub.id);
            },
          });
        }
      }
    }

    if (sectionVisibility.notificationsButton !== false) {
      for (const ann of announcements) {
        if (ann.title?.toLowerCase().includes(q) || ann.content?.toLowerCase().includes(q)) {
          results.push({
            id: `ann-${ann.id}`,
            title: ann.title,
            subtitle: 'إعلان أكاديمي',
            onClick: () => {
              setSearchQuery('');
              setIsSearchOpen(false);
              setIsNotificationsOpen(true);
            },
          });
        }
      }
    }

    return results.slice(0, 8);
  }, [searchQuery, visibleDestinations, announcements, onNavigate, sectionVisibility]);

  const upcomingLectures = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return lectures.filter((l) => l.date >= today && !l.completed).slice(0, 4);
  }, [lectures]);

  const sidebarGroups: Array<{ key: NavDestination['group']; title: string }> = [
    { key: 'primary', title: 'التعلّم اليومي' },
    { key: 'academic', title: 'المقررات والمراجع' },
    { key: 'community', title: 'الكلية والمجتمع' },
    { key: 'tools', title: 'الأدوات والحساب' },
  ];

  const isSecondaryRouteActive = ['subjects', 'subject-detail', 'resources', 'videos', 'dictionary', 'articles', 'college', 'innova', 'schedule', 'gpa', 'pomodoro'].includes(activePage);

  // Portrait Mobile Floating Capsule (admin-configurable destinations backed strictly by real routes & visibility flags)
  const resolvedCapsuleItems: ResolvedCapsuleNavItem[] = useMemo(() => {
    const configItems = sanitizeMobileNavConfig(mobileNavConfig).filter((cfg) =>
      isDestinationVisible(cfg.destinationId, sectionVisibility)
    );
    const configuredPages = new Set(
      configItems
        .map((c) => NAV_DESTINATION_MAP[c.destinationId]?.page)
        .filter((p): p is ActivePage => Boolean(p))
    );

    return configItems.map((cfg) => {
      const meta = NAV_DESTINATION_MAP[cfg.destinationId];
      const baseClose = () => {
        setIsMoreOpen(false);
        setIsNotificationsOpen(false);
      };

      let active = false;
      let badge = 0;
      let onClick = baseClose;

      if (meta.kind === 'notifications') {
        active = isNotificationsOpen;
        badge = unreadCount > 0 ? unreadCount : 0;
        onClick = openNotifications;
      } else if (meta.kind === 'more') {
        const isCurrentPageHiddenFromCapsule =
          !configuredPages.has(activePage) &&
          !(activePage === 'landing' && configuredPages.has('main')) &&
          !(activePage === 'subject-detail' && configuredPages.has('subjects'));
        active = isMoreOpen || (isSecondaryRouteActive && isCurrentPageHiddenFromCapsule);
        onClick = () => {
          setIsNotificationsOpen(false);
          setIsMoreOpen((prev) => !prev);
        };
      } else if (meta.kind === 'gpa') {
        active = activePage === 'gpa';
        onClick = () => {
          baseClose();
          onNavigate('gpa');
        };
      } else if (meta.kind === 'pomodoro') {
        active = activePage === 'pomodoro';
        onClick = () => {
          baseClose();
          onNavigate('pomodoro');
        };
      } else if (meta.kind === 'account') {
        onClick = () => {
          baseClose();
          if (isAuthenticated) openProfileModal();
          else openAuthModal('login');
        };
      } else if (meta.page) {
        const targetPage = meta.page;
        active =
          targetPage === 'main'
            ? activePage === 'main' || activePage === 'landing'
            : targetPage === 'subjects'
            ? activePage === 'subjects' || activePage === 'subject-detail'
            : activePage === targetPage;
        onClick = () => {
          baseClose();
          onNavigate(targetPage);
        };
      }

      return {
        position: cfg.position,
        destinationId: cfg.destinationId,
        label: cfg.label || meta.defaultShortLabel,
        iconId: cfg.iconId,
        active,
        badge,
        onClick,
      };
    });
  }, [
    mobileNavConfig,
    sectionVisibility,
    activePage,
    isNotificationsOpen,
    isMoreOpen,
    isSecondaryRouteActive,
    unreadCount,
    isAuthenticated,
    onNavigate,
    onOpenGpa,
    onOpenPomodoro,
    openAuthModal,
    openProfileModal,
  ]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6FAFB] text-[#071A3D] flex flex-col relative">
      {/* ==================== 1. DESKTOP FIXED NAVY SIDEBAR (>= 1024px) ==================== */}
      <aside
        aria-label="القائمة الجانبية الرئيسية"
        className="app-sidebar-desktop fixed top-0 right-0 bottom-0 w-[252px] bg-[#071A3D] text-white z-40 flex-col border-l border-[#0e2a5c]"
      >
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => onNavigate('main')}
          className="flex flex-col items-center justify-center px-5 pt-6 pb-5 border-b border-white/10 cursor-pointer group flex-shrink-0"
        >
          <div className="w-12 h-12 rounded-2xl bg-white p-1.5 shadow-md flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
            <img
              src="/assets/aistudio/______________42663aaf.svg"
              alt={siteTitle}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="mt-2.5 text-base font-extrabold text-white tracking-tight">
            {siteTitle}
          </span>
          <span className="text-[11px] text-[#BCEBFF]/80 font-medium mt-0.5">
            جامعتك في جيبك
          </span>
        </button>

        {/* Scrollable Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 no-scrollbar">
          {sidebarGroups.map((group) => {
            const items = visibleDestinations.filter((d) => d.group === group.key);
            if (items.length === 0) return null;
            return (
              <div key={group.key} className="space-y-1">
                <p className="px-3 mb-1.5 text-[10px] font-bold text-slate-400/90 tracking-wide">
                  {group.title}
                </p>
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavActive(item);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleDestinationClick(item)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-bold transition-colors cursor-pointer text-right ${
                        active
                          ? 'bg-[#16958E] text-white shadow-sm'
                          : 'text-slate-200/90 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-[#BCEBFF]/80'}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Subtle University Architectural Line-Art Watermark */}
        <div className="px-4 pt-2 pb-4 border-t border-white/10 flex-shrink-0 select-none">
          <svg
            viewBox="0 0 220 56"
            fill="none"
            className="w-full h-11 opacity-25"
            aria-hidden="true"
          >
            <path
              d="M12 52V28L34 18L56 28V52M56 52V32H88V52M88 52V18L110 8L132 18V52M132 52V32H164V52M164 52V28L186 18L208 28V52M4 52H216"
              stroke="#BCEBFF"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M100 52V38C100 32.5 104.5 28 110 28C115.5 28 120 32.5 120 38V52"
              stroke="#BCEBFF"
              strokeWidth="1.2"
            />
            <path
              d="M24 34V42M44 34V42M66 38V45M78 38V45M142 38V45M154 38V45M176 34V42M196 34V42"
              stroke="#BCEBFF"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-center text-[10px] font-semibold text-[#BCEBFF]/65 tracking-wider mt-1">
            Nile Valley University
          </p>
        </div>
      </aside>

      {/* ==================== 2. MOBILE LANDSCAPE COMPACT RAIL ==================== */}
      <aside
        aria-label="شريط التنقل الأفقي المختصر"
        className="app-rail-landscape fixed top-0 right-0 bottom-0 w-[60px] bg-[#071A3D] text-white z-40 flex-col items-center py-2.5 gap-1.5 border-l border-[#0e2a5c] overflow-y-auto no-scrollbar"
      >
        <button
          type="button"
          onClick={() => onNavigate('main')}
          className="w-9 h-9 rounded-xl bg-white p-1 mb-1 flex-shrink-0 overflow-hidden cursor-pointer"
          aria-label={siteTitle}
        >
          <img
            src="/assets/aistudio/______________42663aaf.svg"
            alt={siteTitle}
            className="w-full h-full object-contain"
          />
        </button>

        {resolvedCapsuleItems.map((item) => {
          const Icon = getNavIconComponent(item.iconId);
          return (
            <button
              key={`rail-${item.position}`}
              type="button"
              onClick={item.onClick}
              title={item.label}
              aria-label={item.label}
              className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${
                item.active
                  ? 'bg-[#16958E] text-white'
                  : 'text-[#BCEBFF]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.badge && item.badge > 0 ? (
                <span className="absolute top-1 left-1 w-2 h-2 rounded-full bg-rose-500" />
              ) : null}
            </button>
          );
        })}
      </aside>

      {/* ==================== 3. MAIN COLUMN (TOP BAR + CONTENT) ==================== */}
      <div className="app-main-offset flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Global Sticky White Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E3EDF0]">
          <div className="app-topbar-inner max-w-[1400px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-4">
            {/* Mobile Compact Brand */}
            <button
              type="button"
              onClick={() => onNavigate('main')}
              className="lg:hidden flex items-center gap-2 flex-shrink-0 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-[#E3EDF0] p-0.5 flex items-center justify-center overflow-hidden">
                <img
                  src="/assets/aistudio/______________42663aaf.svg"
                  alt={siteTitle}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-sm font-extrabold text-[#071A3D] whitespace-nowrap">
                {siteTitle}
              </span>
            </button>

            {/* Desktop Global Search Bar */}
            {sectionVisibility.globalSearchButton !== false && (
            <div ref={searchRef} className="relative flex-1 max-w-md hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                placeholder="ابحث في المنصة والمواد والإعلانات..."
                className="w-full h-10 pr-10 pl-4 rounded-xl bg-[#F1F6F8] border border-transparent focus:border-[#16958E]/50 focus:bg-white text-xs font-medium text-[#071A3D] placeholder:text-slate-400 outline-none transition-colors"
              />
              {isSearchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 left-0 top-full mt-2 bg-white border border-[#E3EDF0] rounded-2xl shadow-xl overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-[#F1F6F8] max-h-80 overflow-y-auto">
                      {searchResults.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onClick={res.onClick}
                          className="w-full px-4 py-2.5 text-right hover:bg-[#F6FAFB] flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#071A3D] truncate">{res.title}</p>
                            <p className="text-[11px] text-slate-500">{res.subtitle}</p>
                          </div>
                          <ChevronLeft className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-5 text-center text-xs text-slate-500">
                      لا توجد نتائج مطابقة لـ «{searchQuery}»
                    </p>
                  )}
                </div>
              )}
            </div>
            )}

            {/* Right Utility Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              {/* Mobile Search Trigger */}
              {sectionVisibility.globalSearchButton !== false && (
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                aria-label="بحث في المنصة"
                className="sm:hidden w-9 h-9 rounded-xl bg-[#F1F6F8] hover:bg-[#E3EDF0] text-[#071A3D] flex items-center justify-center cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
              )}

              {/* Desktop Quick Tools */}
              {sectionVisibility.pomodoroTimer !== false && (
                <button
                  type="button"
                  onClick={onOpenPomodoro}
                  title="مؤقت التركيز (بومودورو)"
                  className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#F1F6F8] hover:bg-[#BCEBFF]/45 text-[#071A3D] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Timer className="w-3.5 h-3.5 text-[#16958E]" />
                  <span>التركيز</span>
                </button>
              )}

              {sectionVisibility.gpaCalculator !== false && (
                <button
                  type="button"
                  onClick={onOpenGpa}
                  title="حاسبة المعدل التراكمي GPA"
                  className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#F1F6F8] hover:bg-[#BCEBFF]/45 text-[#071A3D] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Calculator className="w-3.5 h-3.5 text-[#16958E]" />
                  <span>GPA</span>
                </button>
              )}

              {/* Desktop Download ZIP Dropdown (Preserved Existing Feature) */}
              {sectionVisibility.downloadsButton !== false && (
              <div ref={downloadRef} className="relative hidden xl:block">
                <button
                  type="button"
                  onClick={() => setIsDownloadOpen((p) => !p)}
                  title="تحميل المشروع ZIP"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#F1F6F8] hover:bg-[#BCEBFF]/45 text-[#071A3D] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#16958E]" />
                  <span>ZIP</span>
                </button>
                {isDownloadOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 bg-white border border-[#E3EDF0] rounded-2xl shadow-xl p-2.5 z-50 text-right">
                    <p className="text-[11px] font-bold text-slate-400 px-2 pb-1.5">صيغة التحميل:</p>
                    <a
                      href="/dist_web_app.zip"
                      download="dist_web_app.zip"
                      onClick={() => setIsDownloadOpen(false)}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl hover:bg-[#F6FAFB] text-xs font-bold text-[#071A3D]"
                    >
                      <div>
                        <span className="block text-[#16958E]">نسخة الاستضافة (HTML/JS)</span>
                        <span className="text-[10px] text-slate-400 font-normal">جاهزة للرفع أونلاين</span>
                      </div>
                      <PackageCheck className="w-4 h-4 text-[#16958E] flex-shrink-0" />
                    </a>
                    <a
                      href="/project_source.zip"
                      download="project_source.zip"
                      onClick={() => setIsDownloadOpen(false)}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl hover:bg-[#F6FAFB] text-xs font-bold text-[#071A3D]"
                    >
                      <div>
                        <span className="block">الكود المصدري الكامل</span>
                        <span className="text-[10px] text-slate-400 font-normal">React + TypeScript</span>
                      </div>
                      <Download className="w-4 h-4 text-[#071A3D] flex-shrink-0" />
                    </a>
                  </div>
                )}
              </div>
              )}

              {/* Notifications Bell */}
              {sectionVisibility.notificationsButton !== false && (
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={openNotifications}
                  aria-label="الإشعارات والإعلانات"
                  className="relative w-9 h-9 rounded-xl bg-[#F1F6F8] hover:bg-[#BCEBFF]/45 text-[#071A3D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {badgeTotal > 0 && (
                    <span className="absolute -top-0.5 -left-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold font-mono tabular-nums flex items-center justify-center border-2 border-white">
                      {badgeTotal > 9 ? '9+' : badgeTotal}
                    </span>
                  )}
                </button>

                {isNotificationsOpen && (
                  <div className="fixed sm:absolute left-3 right-3 sm:right-auto sm:left-0 top-16 sm:top-full sm:mt-2 sm:w-80 bg-white border border-[#E3EDF0] rounded-2xl shadow-2xl overflow-hidden z-50 text-right">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F6F8]">
                      <h3 className="text-xs font-extrabold text-[#071A3D]">الإشعارات والإعلانات</h3>
                      <button
                        type="button"
                        onClick={() => setIsNotificationsOpen(false)}
                        className="text-slate-400 hover:text-[#071A3D] cursor-pointer"
                        aria-label="إغلاق"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="max-h-96 overflow-y-auto divide-y divide-[#F1F6F8]">
                      {upcomingLectures.length > 0 && (
                        <div className="p-3 bg-[#F6FAFB]">
                          <p className="text-[10px] font-bold text-[#16958E] mb-2">
                            محاضرات قادمة ({upcomingLectures.length})
                          </p>
                          <div className="space-y-1.5">
                            {upcomingLectures.map((lec) => (
                              <button
                                key={lec.id}
                                type="button"
                                onClick={() => {
                                  setIsNotificationsOpen(false);
                                  onNavigate('schedule');
                                }}
                                className="w-full text-right p-2 rounded-lg bg-white border border-[#E3EDF0] hover:border-[#16958E]/50 cursor-pointer flex items-center justify-between gap-2"
                              >
                                <span className="text-xs font-bold text-[#071A3D] truncate">{lec.title}</span>
                                <span className="text-[10px] font-mono tabular-nums text-slate-500 flex items-center gap-1 flex-shrink-0">
                                  <Clock className="w-3 h-3 text-[#16958E]" />
                                  {lec.time}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {announcements.length > 0 ? (
                        announcements.slice(0, 6).map((ann) => (
                          <div key={ann.id} className="p-3.5 hover:bg-[#F6FAFB] transition-colors">
                            <div className="flex items-start gap-2.5">
                              <div className="w-7 h-7 rounded-lg bg-[#BCEBFF]/45 text-[#16958E] flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Megaphone className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-[#071A3D] leading-snug">{ann.title}</p>
                                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                  {ann.content}
                                </p>
                                {ann.link && (
                                  <a
                                    href={ann.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16958E] mt-1.5 hover:underline"
                                  >
                                    <span>عرض التفاصيل</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-6 text-center text-xs text-slate-500">
                          لا توجد إعلانات جديدة حالياً
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              )}

              {/* User Profile / Login Control */}
              {sectionVisibility.authButton !== false && (authLoading ? (
                <div className="w-9 h-9 rounded-xl bg-[#F1F6F8] flex items-center justify-center">
                  <span className="w-4 h-4 rounded-full border-2 border-[#16958E] border-t-transparent animate-spin" />
                </div>
              ) : isAuthenticated && userProfile ? (
                <button
                  type="button"
                  onClick={openProfileModal}
                  title="الحساب الشخصي والتفضيلات"
                  className="h-9 pl-2.5 pr-1 rounded-xl bg-[#F1F6F8] hover:bg-[#BCEBFF]/45 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {userProfile.photoURL ? (
                    <img
                      src={userProfile.photoURL}
                      alt={userProfile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-lg object-cover border border-[#16958E]/30"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-[#071A3D] text-[#BCEBFF] flex items-center justify-center">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <span className="hidden lg:inline text-xs font-bold text-[#071A3D] max-w-[90px] truncate">
                    {firstName}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="h-9 px-3 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#BCEBFF]" />
                  <span className="hidden sm:inline">دخول</span>
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Mobile Search Overlay */}
        {sectionVisibility.globalSearchButton !== false && isSearchOpen && (
          <div className="sm:hidden fixed inset-0 z-50 bg-[#071A3D]/40 backdrop-blur-xs p-3" onClick={() => setIsSearchOpen(false)}>
            <div className="bg-white rounded-2xl border border-[#E3EDF0] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-2 p-3 border-b border-[#F1F6F8]">
                <Search className="w-4 h-4 text-[#16958E] flex-shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في المواد والأقسام والإعلانات..."
                  className="flex-1 text-sm text-[#071A3D] placeholder:text-slate-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-[#F1F6F8] flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F6F8]">
                {searchQuery.trim() === '' ? (
                  <p className="p-5 text-center text-xs text-slate-500">اكتب اسم مادة أو خدمة أو إعلان...</p>
                ) : searchResults.length > 0 ? (
                  searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={res.onClick}
                      className="w-full px-4 py-3 text-right hover:bg-[#F6FAFB] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#071A3D] truncate">{res.title}</p>
                        <p className="text-[11px] text-slate-500">{res.subtitle}</p>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    </button>
                  ))
                ) : (
                  <p className="p-5 text-center text-xs text-slate-500">لا توجد نتائج مطابقة</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Slot */}
        <div className="flex-1 min-w-0 flex flex-col">
          {children}
        </div>
      </div>

      {/* ==================== 4. MOBILE PORTRAIT FLOATING BOTTOM NAVIGATION CAPSULE ==================== */}
      <FloatingNavigationCapsule items={resolvedCapsuleItems} />

      {/* ==================== 5. "المزيد" SECONDARY NAVIGATION DRAWER (MOBILE + LANDSCAPE) ==================== */}
      {isMoreOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#071A3D]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setIsMoreOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-[#E3EDF0] shadow-2xl max-h-[82vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F1F6F8] flex-shrink-0">
              <div>
                <h2 className="text-sm font-extrabold text-[#071A3D]">جميع أقسام وأدوات المنصة</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">وصول سريع لكل الخدمات الأكاديمية</p>
              </div>
              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                className="w-8 h-8 rounded-xl bg-[#F1F6F8] text-slate-600 flex items-center justify-center cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5">
              {sidebarGroups.map((group) => {
                const items = visibleDestinations.filter((d) => d.group === group.key);
                if (items.length === 0) return null;
                return (
                  <div key={group.key}>
                    <p className="text-[11px] font-bold text-slate-400 mb-2 px-1">{group.title}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {items.map((item) => {
                        const Icon = item.icon;
                        const active = isNavActive(item);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleDestinationClick(item)}
                            className={`flex items-center gap-2.5 p-3 rounded-2xl border text-right transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#16958E] text-white border-[#16958E]'
                                : 'bg-[#F6FAFB] hover:bg-[#BCEBFF]/30 text-[#071A3D] border-[#E3EDF0]'
                            }`}
                          >
                            <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-[#16958E]'}`} />
                            <span className="text-xs font-bold leading-snug">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Telegram Bot & Quick Downloads */}
              {(sectionVisibility.telegramCard !== false || sectionVisibility.downloadsButton !== false) && (
              <div className="pt-3 border-t border-[#F1F6F8] flex flex-wrap items-center gap-2">
                {sectionVisibility.telegramCard !== false && (
                <a
                  href={telegramBotLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[160px] h-10 px-4 rounded-xl bg-[#071A3D] text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5 rotate-180 text-[#BCEBFF]" />
                  <span>بوت التلجرام الرسمي</span>
                </a>
                )}
                {sectionVisibility.downloadsButton !== false && (
                <a
                  href="/dist_web_app.zip"
                  download="dist_web_app.zip"
                  onClick={() => setIsMoreOpen(false)}
                  className="h-10 px-4 rounded-xl bg-[#F1F6F8] text-[#071A3D] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#16958E]" />
                  <span>ZIP</span>
                </a>
                )}
              </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
