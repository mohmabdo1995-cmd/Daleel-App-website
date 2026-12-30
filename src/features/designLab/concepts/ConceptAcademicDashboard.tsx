import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  ClipboardCheck,
  Compass,
  Calendar,
  BookA,
  Video,
  FileText,
  Users,
  Calculator,
  Timer,
  Search,
  Bell,
  Menu,
  X,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Play,
} from 'lucide-react';
import {
  ConceptProps,
  PREVIEW_MEDIA,
  STUDENT_SAMPLE,
  PREVIEW_SUBJECTS,
  TODAY_LECTURES,
  UNIVERSITY_ANNOUNCEMENTS,
  JOURNEY_NODES_SAMPLE,
  PLATFORM_SERVICES,
} from '../sharedPreviewData';

export const ConceptAcademicDashboard: React.FC<ConceptProps> = ({
  viewport,
  activePage,
  onNavigatePage,
  onShowNotice,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'الكل' | 'أساسية' | 'سريرية'>('الكل');

  const isPortrait = viewport === 'portrait';
  const isLandscape = viewport === 'landscape';
  const isDesktop = viewport === 'desktop';

  const navGroups = [
    {
      title: 'الدراسة الأساسية',
      items: [
        { id: 'home', label: 'لوحة الطالب', icon: Home, page: 'home' as const },
        { id: 'subjects', label: 'المواد والمصادر', icon: BookOpen, page: 'subjects' as const },
        { id: 'mcq', label: 'بنك الأسئلة MCQ', icon: ClipboardCheck, page: 'mcq' as const },
        { id: 'journey', label: 'رحلتك في الطب', icon: Compass, page: 'journey' as const },
      ],
    },
    {
      title: 'الخدمات الأكاديمية',
      items: [
        { id: 'schedule', label: 'الجدول الدراسي', icon: Calendar },
        { id: 'dictionary', label: 'المصطلحات الطبية', icon: BookA },
        { id: 'videos', label: 'المكتبة المرئية', icon: Video },
        { id: 'articles', label: 'المقالات الأكاديمية', icon: FileText },
        { id: 'innova', label: 'جمعية INNOVA', icon: Users },
      ],
    },
    {
      title: 'أدوات مساعدة',
      items: [
        { id: 'gpa', label: 'حاسبة المعدل', icon: Calculator },
        { id: 'pomodoro', label: 'مؤقت بومودورو', icon: Timer },
      ],
    },
  ];

  const handleNavItem = (item: { label: string; page?: 'home' | 'subjects' | 'mcq' | 'journey' }) => {
    setDrawerOpen(false);
    if (item.page) {
      onNavigatePage(item.page);
    } else {
      onShowNotice(`قسم «${item.label}» متاح داخل الهيكل الكامل للاتجاه A`);
    }
  };

  const filteredSubjects = PREVIEW_SUBJECTS.filter((s) => {
    const matchesCat = subjectFilter === 'الكل' || s.category === subjectFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.nameAr.includes(q) ||
      s.nameEn.toLowerCase().includes(q) ||
      s.nextTopic.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const renderSidebarContent = (compact = false) => (
    <div className="flex flex-col h-full bg-[#071A3D] text-white">
      {/* Brand */}
      <div className={`flex items-center border-b border-white/10 ${compact ? 'justify-center py-3' : 'gap-3 px-5 py-4'}`}>
        <div className="w-9 h-9 rounded-lg bg-white p-1 flex-shrink-0 overflow-hidden">
          <img src={PREVIEW_MEDIA.logo} alt="دليلك الجامعي" className="w-full h-full object-contain" />
        </div>
        {!compact && (
          <div className="min-w-0">
            <p className="text-sm font-extrabold leading-tight truncate">دليلك الجامعي</p>
            <p className="text-[11px] text-[#BCEBFF]/80 truncate">جامعة وادي النيل · الطب</p>
          </div>
        )}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title} className={compact ? 'px-1.5' : 'px-3'}>
            {!compact && (
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400">
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.page === activePage;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => handleNavItem(item)}
                    className={`w-full flex items-center rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      compact ? 'justify-center py-2.5' : 'gap-2.5 px-2.5 py-2'
                    } ${
                      isActive
                        ? 'bg-[#16958E] text-white'
                        : 'text-slate-200/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {!compact && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Student summary footer */}
      {!compact && (
        <div className="p-4 border-t border-white/10">
          <p className="text-xs font-bold text-white truncate">{STUDENT_SAMPLE.name}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{STUDENT_SAMPLE.yearLabel}</p>
        </div>
      )}
    </div>
  );

  const renderHomeContent = () => (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <p className="text-xs font-bold text-[#16958E]">الفصل الدراسي الخامس · 2026</p>
          <h1 className={`${isPortrait ? 'text-xl' : 'text-2xl'} font-extrabold text-[#071A3D] mt-0.5`}>
            صباح الخير، {STUDENT_SAMPLE.shortName}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigatePage('mcq')}
            className="h-9 px-4 rounded-lg bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            بدء اختبار MCQ
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('journey')}
            className="h-9 px-4 rounded-lg border border-slate-300 hover:border-[#071A3D] text-[#071A3D] text-xs font-bold transition-colors cursor-pointer"
          >
            متابعة الرحلة
          </button>
        </div>
      </div>

      {/* Flat Hairline KPI Row */}
      <div className={`grid border border-slate-200 rounded-xl bg-white overflow-hidden ${isPortrait ? 'grid-cols-2' : 'grid-cols-4'}`}>
        {[
          { label: 'المعدل التراكمي', value: STUDENT_SAMPLE.gpa, meta: 'من 4.00' },
          { label: 'الأسئلة المحلولة', value: STUDENT_SAMPLE.solvedQuestions.toLocaleString('en'), meta: `دقة ${STUDENT_SAMPLE.accuracy}%` },
          { label: 'تقدّم الرحلة', value: `${STUDENT_SAMPLE.completedLessons}/${STUDENT_SAMPLE.totalLessons}`, meta: 'درس مكتمل' },
          { label: 'محاضرات اليوم', value: `${TODAY_LECTURES.length}`, meta: 'أقربها 08:30' },
        ].map((kpi, idx) => (
          <div
            key={kpi.label}
            className={`p-4 ${idx > 0 ? 'border-slate-200' : ''} ${
              isPortrait
                ? `${idx % 2 === 1 ? 'border-r' : ''} ${idx >= 2 ? 'border-t' : ''}`
                : idx > 0
                ? 'border-r'
                : ''
            }`}
          >
            <p className="text-[11px] font-semibold text-slate-500">{kpi.label}</p>
            <p className="text-xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-1">
              {kpi.value}
            </p>
            <p className="text-[11px] text-[#16958E] font-medium mt-0.5">{kpi.meta}</p>
          </div>
        ))}
      </div>

      {/* Primary Two-Column Workspace */}
      <div className={`grid gap-6 ${isDesktop ? 'grid-cols-12' : 'grid-cols-1'}`}>
        {/* Left/Main: Structured Schedule Table */}
        <section className={isDesktop ? 'col-span-8' : ''}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-[#071A3D]">جدول محاضرات اليوم</h2>
            <button
              type="button"
              onClick={() => onShowNotice('تم فتح الجدول الدراسي الأسبوعي الكامل')}
              className="text-xs font-bold text-[#16958E] hover:underline cursor-pointer"
            >
              عرض الأسبوع الكامل
            </button>
          </div>
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <table className="w-full text-right border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-[11px] font-bold text-slate-500">
                  <th className="py-2.5 px-3 w-20">الوقت</th>
                  <th className="py-2.5 px-3">الموضوع والمقرر</th>
                  {!isPortrait && <th className="py-2.5 px-3">القاعة والمحاضر</th>}
                  <th className="py-2.5 px-3 w-20">النوع</th>
                </tr>
              </thead>
              <tbody>
                {TODAY_LECTURES.map((lec) => (
                  <tr
                    key={lec.id}
                    onClick={() => onShowNotice(`تفاصيل المحاضرة: ${lec.title} — ${lec.hall}`)}
                    className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3 text-xs font-mono font-bold tabular-nums text-[#071A3D]">
                      {lec.time}
                    </td>
                    <td className="py-3 px-3">
                      <p className="text-xs font-bold text-[#071A3D]">{lec.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {lec.subjectEn}
                        {isPortrait ? ` · ${lec.hall}` : ''}
                      </p>
                    </td>
                    {!isPortrait && (
                      <td className="py-3 px-3 text-xs text-slate-600">
                        <p>{lec.hall}</p>
                        <p className="text-[11px] text-slate-400">{lec.doctor}</p>
                      </td>
                    )}
                    <td className="py-3 px-3 text-[11px] font-bold text-[#16958E]">{lec.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Enrolled Subjects Progress Table */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-[#071A3D]">تقدّم المقررات المسجّلة</h2>
              <button
                type="button"
                onClick={() => onNavigatePage('subjects')}
                className="text-xs font-bold text-[#16958E] hover:underline cursor-pointer"
              >
                إدارة جميع المواد
              </button>
            </div>
            <div className="border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
              {PREVIEW_SUBJECTS.slice(0, 4).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigatePage('subjects')}
                  className="w-full flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50 transition-colors text-right cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#071A3D]">
                      {sub.nameAr}{' '}
                      <span className="text-slate-400 font-normal">· {sub.nameEn}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{sub.nextTopic}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                      <div
                        className="h-full bg-[#16958E] rounded-full"
                        style={{ width: `${sub.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono font-bold tabular-nums text-[#071A3D] w-9 text-left">
                      {sub.progress}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Secondary Column: Announcements & Quick Services */}
        <aside className={`${isDesktop ? 'col-span-4' : ''} space-y-6`}>
          <div>
            <h2 className="text-sm font-extrabold text-[#071A3D] mb-3">إعلانات الكلية والمنصة</h2>
            <div className="border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
              {UNIVERSITY_ANNOUNCEMENTS.map((ann) => (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => onShowNotice(ann.title)}
                  className="w-full text-right p-3.5 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <p className="text-[11px] text-slate-500">
                    {ann.source} · {ann.date}
                  </p>
                  <p className="text-xs font-bold text-[#071A3D] mt-1 leading-relaxed">
                    {ann.title}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-extrabold text-[#071A3D] mb-3">وصول سريع</h2>
            <div className="border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
              {PLATFORM_SERVICES.slice(4, 9).map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => onShowNotice(`فتح قسم ${svc.label}`)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 hover:bg-slate-50 text-xs font-bold text-[#071A3D] cursor-pointer"
                >
                  <span>{svc.label}</span>
                  <span className="text-[11px] font-mono text-slate-400">{svc.metric}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );

  const renderSubjectsContent = () => (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#071A3D]">المقررات الدراسية والمصادر</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            تنظيم موحّد لكل مادة مع المحاضرات وبنك الأسئلة ومستوى الإنجاز
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-bold border-b border-slate-200 sm:border-0">
          {(['الكل', 'أساسية', 'سريرية'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSubjectFilter(cat)}
              className={`pb-1.5 border-b-2 cursor-pointer ${
                subjectFilter === cat
                  ? 'border-[#16958E] text-[#071A3D]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl bg-white overflow-x-auto">
        <table className="w-full text-right border-collapse min-w-[460px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500">
            <tr>
              <th className="py-2.5 px-4">المقرر</th>
              <th className="py-2.5 px-3">السنة</th>
              <th className="py-2.5 px-3">المحاضرات</th>
              <th className="py-2.5 px-3">الأسئلة</th>
              <th className="py-2.5 px-3">التقدّم</th>
              <th className="py-2.5 px-3 w-20">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubjects.map((sub) => (
              <tr key={sub.id} className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50">
                <td className="py-3 px-4">
                  <p className="text-xs font-bold text-[#071A3D]">{sub.nameAr}</p>
                  <p className="text-[11px] text-slate-400">{sub.nameEn}</p>
                </td>
                <td className="py-3 px-3 text-xs text-slate-600">{sub.year}</td>
                <td className="py-3 px-3 text-xs font-mono tabular-nums text-[#071A3D]">{sub.lectures}</td>
                <td className="py-3 px-3 text-xs font-mono tabular-nums text-[#071A3D]">{sub.questions}</td>
                <td className="py-3 px-3 text-xs font-mono tabular-nums font-bold text-[#16958E]">{sub.progress}%</td>
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => onShowNotice(`فتح ملفات مقرر ${sub.nameAr}`)}
                    className="text-xs font-bold text-[#071A3D] hover:text-[#16958E] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>فتح</span>
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMcqContent = () => (
    <div className="space-y-5">
      <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#071A3D]">بنك الأسئلة MCQ</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            اختر المقرر لبدء جلسة تدريب أو مراجعة الأسئلة الخاطئة
          </p>
        </div>
        <button
          type="button"
          onClick={() => onShowNotice('تم إعداد جلسة اختبار سريعة (20 سؤالاً)')}
          className="h-9 px-4 rounded-lg bg-[#16958E] hover:bg-[#127d77] text-white text-xs font-bold cursor-pointer self-start"
        >
          متابعة إعداد الاختبار
        </button>
      </div>

      <div className="border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
        {PREVIEW_SUBJECTS.map((sub) => (
          <div key={sub.id} className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50">
            <div>
              <p className="text-xs font-bold text-[#071A3D]">
                {sub.nameAr} <span className="text-slate-400 font-normal">· {sub.nameEn}</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {sub.questions} سؤالاً متاحاً · الجاهزية {sub.progress}%
              </p>
            </div>
            <button
              type="button"
              onClick={() => onShowNotice(`تحديد أسئلة ${sub.nameAr} ضمن الاختبار`)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:border-[#071A3D] text-xs font-bold text-[#071A3D] cursor-pointer"
            >
              تحديد
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderJourneyContent = () => (
    <div className="space-y-5">
      <div className="pb-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#071A3D]">رحلتك في الطب</h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {STUDENT_SAMPLE.completedLessons} من {STUDENT_SAMPLE.totalLessons} درساً · {STUDENT_SAMPLE.xp} XP · سلسلة {STUDENT_SAMPLE.streakDays} يوماً
          </p>
        </div>
        <button
          type="button"
          onClick={() => onShowNotice('استئناف الدرس الحالي: الضفيرة العضدية وإصابات الأعصاب')}
          className="h-9 px-4 rounded-lg bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold cursor-pointer"
        >
          استئناف الدرس
        </button>
      </div>

      <div className="border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
        {JOURNEY_NODES_SAMPLE.map((node) => (
          <button
            key={node.id}
            type="button"
            onClick={() => onShowNotice(`عرض الدرس: ${node.title}`)}
            className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-right hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              {node.status === 'done' && <CheckCircle2 className="w-4 h-4 text-[#16958E] flex-shrink-0" />}
              {node.status === 'current' && <Play className="w-4 h-4 text-[#071A3D] flex-shrink-0" />}
              {node.status === 'locked' && <Lock className="w-4 h-4 text-slate-300 flex-shrink-0" />}
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">{node.unit} · {node.typeSummary}</p>
                <p className={`text-xs font-bold truncate mt-0.5 ${node.status === 'locked' ? 'text-slate-400' : 'text-[#071A3D]'}`}>
                  {node.title}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 flex-shrink-0">
              +{node.xp} XP
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-full flex bg-[#F5F7FA] text-[#071A3D] relative">
      {/* Desktop Full Sidebar */}
      {isDesktop && (
        <aside className="w-60 flex-shrink-0 border-l border-slate-200 sticky top-0 h-screen">
          {renderSidebarContent(false)}
        </aside>
      )}

      {/* Landscape Compact Rail */}
      {isLandscape && (
        <aside className="w-14 flex-shrink-0 border-l border-slate-200 sticky top-0 h-[390px]">
          {renderSidebarContent(true)}
        </aside>
      )}

      {/* Portrait Slide Drawer */}
      {isPortrait && drawerOpen && (
        <div className="absolute inset-0 z-30 flex bg-black/50" onClick={() => setDrawerOpen(false)}>
          <div className="w-64 h-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-full">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="absolute left-3 top-4 text-white/80 hover:text-white cursor-pointer"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
              {renderSidebarContent(false)}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {isPortrait && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#071A3D] cursor-pointer flex-shrink-0"
                aria-label="فتح القائمة"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في المواد، المحاضرات، المصطلحات..."
                className="w-full h-9 pr-9 pl-3 rounded-lg bg-slate-100 text-xs text-[#071A3D] placeholder:text-slate-400 outline-none focus:bg-white focus:ring-1 focus:ring-[#16958E]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => onShowNotice('لديك 3 إعلانات أكاديمية غير مقروءة')}
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              aria-label="الإشعارات"
            >
              <Bell className="w-4 h-4" />
            </button>
            {!isPortrait && (
              <span className="text-xs font-bold text-[#071A3D] px-2">
                {STUDENT_SAMPLE.shortName} · س3
              </span>
            )}
          </div>
        </header>

        {/* Active View Body */}
        <div className={`${isPortrait ? 'p-4' : isLandscape ? 'p-4' : 'p-6 lg:p-8'} max-w-6xl w-full mx-auto flex-1`}>
          {activePage === 'home' && renderHomeContent()}
          {activePage === 'subjects' && renderSubjectsContent()}
          {activePage === 'mcq' && renderMcqContent()}
          {activePage === 'journey' && renderJourneyContent()}
        </div>
      </div>
    </div>
  );
};
