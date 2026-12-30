import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  ClipboardCheck,
  Compass,
  Grid,
  ArrowLeft,
  Clock,
  ChevronLeft,
  CheckCircle2,
  Play,
  Lock,
  Calculator,
  Timer,
  BookA,
  Video,
  FileText,
  Users,
  X,
} from 'lucide-react';
import {
  ConceptProps,
  PREVIEW_MEDIA,
  STUDENT_SAMPLE,
  PREVIEW_SUBJECTS,
  TODAY_LECTURES,
  UNIVERSITY_ANNOUNCEMENTS,
  JOURNEY_NODES_SAMPLE,
} from '../sharedPreviewData';

export const ConceptAppExperience: React.FC<ConceptProps> = ({
  viewport,
  activePage,
  onNavigatePage,
  onShowNotice,
}) => {
  const [toolsSheetOpen, setToolsSheetOpen] = useState(false);

  const isPortrait = viewport === 'portrait';
  const isLandscape = viewport === 'landscape';
  const isDesktop = viewport === 'desktop';

  const tabs = [
    { id: 'home', label: 'الرئيسية', icon: Home, page: 'home' as const },
    { id: 'subjects', label: 'المواد', icon: BookOpen, page: 'subjects' as const },
    { id: 'mcq', label: 'الاختبارات', icon: ClipboardCheck, page: 'mcq' as const },
    { id: 'journey', label: 'الرحلة', icon: Compass, page: 'journey' as const },
    { id: 'more', label: 'الأدوات', icon: Grid },
  ];

  const handleTabClick = (tab: { id: string; label: string; page?: 'home' | 'subjects' | 'mcq' | 'journey' }) => {
    if (tab.page) {
      setToolsSheetOpen(false);
      onNavigatePage(tab.page);
    } else {
      setToolsSheetOpen(true);
    }
  };

  const renderHome = () => (
    <div className="space-y-6">
      {/* Compact Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`${isPortrait ? 'text-xl' : 'text-2xl'} font-extrabold text-[#071A3D]`}>
            مرحباً، {STUDENT_SAMPLE.shortName}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{STUDENT_SAMPLE.yearLabel}</p>
        </div>
        <div className="text-left">
          <p className="text-xs font-extrabold font-mono tabular-nums text-[#16958E]">
            {STUDENT_SAMPLE.streakDays} يوم
          </p>
          <p className="text-[11px] text-slate-400">سلسلة التعلّم</p>
        </div>
      </div>

      {/* Primary Continue Card (Single Hero Focus) */}
      <button
        type="button"
        onClick={() => onNavigatePage('journey')}
        className="w-full text-right rounded-2xl bg-[#071A3D] text-white p-5 hover:bg-[#0c2654] transition-colors cursor-pointer"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-[#BCEBFF]">استئناف آخر جلسة · رحلتك في الطب</p>
            <h2 className={`${isPortrait ? 'text-base' : 'text-lg'} font-extrabold leading-snug`}>
              الضفيرة العضدية وإصابات الأعصاب
            </h2>
            <p className="text-xs text-slate-300 tabular-nums">
              الوحدة 2 · أنجزت {STUDENT_SAMPLE.completedLessons} من {STUDENT_SAMPLE.totalLessons} درساً
            </p>
          </div>
          <span className="w-10 h-10 rounded-full bg-[#16958E] flex items-center justify-center flex-shrink-0">
            <Play className="w-4 h-4 text-white fill-white" />
          </span>
        </div>
        <div className="mt-4 h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#16958E] rounded-full"
            style={{ width: `${Math.round((STUDENT_SAMPLE.completedLessons / STUDENT_SAMPLE.totalLessons) * 100)}%` }}
          />
        </div>
      </button>

      {/* Horizontal Quick Actions Strip */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold text-slate-500">إجراءات سريعة</h3>
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {[
            { label: 'اختبار MCQ سريع', icon: ClipboardCheck, action: () => onNavigatePage('mcq') },
            { label: 'قاموس المصطلحات', icon: BookA, action: () => onShowNotice('فتح فهرس المصطلحات الطبية (8000+ مصطلح)') },
            { label: 'حاسبة المعدل', icon: Calculator, action: () => onShowNotice('تشغيل حاسبة المعدل التراكمي') },
            { label: 'مؤقت بومودورو', icon: Timer, action: () => onShowNotice('تشغيل جلسة تركيز 25 دقيقة') },
            { label: 'المكتبة المرئية', icon: Video, action: () => onShowNotice('تصفّح الفيديوهات التعليمية') },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="flex-shrink-0 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-[#BCEBFF]/40 text-[#071A3D] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Icon className="w-4 h-4 text-[#16958E]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* App List Sections */}
      <div className={`grid gap-6 ${isDesktop ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {/* Today Schedule List */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-extrabold text-[#071A3D]">محاضرات اليوم</h3>
            <button
              type="button"
              onClick={() => onShowNotice('عرض الجدول الأسبوعي')}
              className="text-xs font-bold text-[#16958E] cursor-pointer"
            >
              الكل
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {TODAY_LECTURES.slice(0, 3).map((lec) => (
              <button
                key={lec.id}
                type="button"
                onClick={() => onShowNotice(`${lec.title} · ${lec.hall}`)}
                className="w-full flex items-center justify-between gap-3 p-3.5 text-right hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#071A3D] truncate">{lec.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-[#16958E]" />
                    <span className="font-mono tabular-nums">{lec.time}</span>
                    <span>· {lec.hall}</span>
                  </p>
                </div>
                <ChevronLeft className="w-4 h-4 text-slate-300 flex-shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* Subjects Shortcuts */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-extrabold text-[#071A3D]">موادك النشطة</h3>
            <button
              type="button"
              onClick={() => onNavigatePage('subjects')}
              className="text-xs font-bold text-[#16958E] cursor-pointer"
            >
              تصفّح الكل
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {PREVIEW_SUBJECTS.slice(0, 3).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onNavigatePage('subjects')}
                className="w-full flex items-center justify-between gap-3 p-3.5 text-right hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#071A3D]">{sub.nameAr}</p>
                  <div className="mt-1.5 h-1 w-full max-w-[160px] bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#16958E]" style={{ width: `${sub.progress}%` }} />
                  </div>
                </div>
                <span className="text-xs font-mono font-bold tabular-nums text-[#071A3D]">
                  {sub.progress}%
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Announcements Feed */}
      <section>
        <h3 className="text-sm font-extrabold text-[#071A3D] mb-2">آخر التحديثات</h3>
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {UNIVERSITY_ANNOUNCEMENTS.map((ann) => (
            <button
              key={ann.id}
              type="button"
              onClick={() => onShowNotice(ann.title)}
              className="w-full p-3.5 text-right hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400">{ann.source} · {ann.date}</p>
                <p className="text-xs font-bold text-[#071A3D] truncate mt-0.5">{ann.title}</p>
              </div>
              <ArrowLeft className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );

  const renderSubjects = () => (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold text-[#071A3D]">المواد والمصادر</h1>
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {PREVIEW_SUBJECTS.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => onShowNotice(`فتح مصادر ${sub.nameAr}`)}
            className="w-full p-4 flex items-center justify-between text-right hover:bg-slate-50 cursor-pointer"
          >
            <div>
              <p className="text-sm font-bold text-[#071A3D]">{sub.nameAr}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {sub.nameEn} · {sub.lectures} محاضرة · {sub.questions} سؤالاً
              </p>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-[#16958E]">{sub.progress}%</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderMcq = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-[#071A3D]">بنك الأسئلة</h1>
        <button
          type="button"
          onClick={() => onShowNotice('بدء اختبار MCQ جديد')}
          className="px-3.5 py-2 rounded-xl bg-[#16958E] text-white text-xs font-bold cursor-pointer"
        >
          ابدأ الاختبار
        </button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {PREVIEW_SUBJECTS.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => onShowNotice(`اختيار ${sub.nameAr} للاختبار`)}
            className="w-full p-4 flex items-center justify-between text-right hover:bg-slate-50 cursor-pointer"
          >
            <div>
              <p className="text-sm font-bold text-[#071A3D]">{sub.nameAr}</p>
              <p className="text-[11px] text-slate-500 tabular-nums">{sub.questions} سؤالاً متاحاً</p>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400" />
          </button>
        ))}
      </div>
    </div>
  );

  const renderJourney = () => (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#071A3D] text-white p-4">
        <p className="text-xs text-[#BCEBFF] font-bold">رحلتك في الطب</p>
        <p className="text-lg font-extrabold mt-0.5 tabular-nums">
          {STUDENT_SAMPLE.completedLessons} / {STUDENT_SAMPLE.totalLessons} درس · {STUDENT_SAMPLE.xp} XP
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {JOURNEY_NODES_SAMPLE.map((node) => (
          <button
            key={node.id}
            type="button"
            onClick={() => onShowNotice(`فتح الدرس: ${node.title}`)}
            className="w-full p-4 flex items-center justify-between gap-3 text-right hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              {node.status === 'done' && <CheckCircle2 className="w-5 h-5 text-[#16958E] flex-shrink-0" />}
              {node.status === 'current' && <Play className="w-5 h-5 text-[#071A3D] flex-shrink-0" />}
              {node.status === 'locked' && <Lock className="w-5 h-5 text-slate-300 flex-shrink-0" />}
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#071A3D] truncate">{node.title}</p>
                <p className="text-[11px] text-slate-500">{node.unit} · {node.activityCount} أنشطة</p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">+{node.xp}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-full bg-[#F6F8FB] text-[#071A3D] flex relative">
      {/* Desktop / Landscape Docked Navigation Rail */}
      {!isPortrait && (
        <aside
          className={`${
            isDesktop ? 'w-20' : 'w-16'
          } flex-shrink-0 bg-white border-l border-slate-200 flex flex-col items-center py-4 gap-2 sticky top-0 ${
            isLandscape ? 'h-[390px]' : 'h-screen'
          }`}
        >
          <img src={PREVIEW_MEDIA.logo} alt="دليلك الجامعي" className="w-8 h-8 object-contain mb-3" />
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.page === activePage || (tab.id === 'more' && toolsSheetOpen);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab)}
                className={`w-14 py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] font-bold transition-colors cursor-pointer ${
                  active ? 'bg-[#071A3D] text-white' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Minimal App Top Bar */}
        <header className="sticky top-0 z-20 h-13 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {isPortrait && <img src={PREVIEW_MEDIA.logo} alt="دليلك" className="w-7 h-7 object-contain" />}
            <span className="text-sm font-extrabold text-[#071A3D]">دليلك الجامعي</span>
          </div>
          <span className="text-xs font-bold text-[#16958E] font-mono tabular-nums">
            GPA {STUDENT_SAMPLE.gpa}
          </span>
        </header>

        {/* Content */}
        <div className={`flex-1 max-w-4xl w-full mx-auto ${isPortrait ? 'p-4 pb-20' : 'p-5 sm:p-8'}`}>
          {activePage === 'home' && renderHome()}
          {activePage === 'subjects' && renderSubjects()}
          {activePage === 'mcq' && renderMcq()}
          {activePage === 'journey' && renderJourney()}
        </div>

        {/* Portrait Bottom Navigation Bar */}
        {isPortrait && (
          <nav className="sticky bottom-0 z-20 bg-white border-t border-slate-200 px-2 py-1.5 grid grid-cols-5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = tab.page === activePage || (tab.id === 'more' && toolsSheetOpen);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab)}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                    active ? 'text-[#16958E]' : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Tools Drawer Sheet */}
      {toolsSheetOpen && (
        <div className="absolute inset-0 z-30 bg-black/40 flex items-end sm:items-center justify-center p-4" onClick={() => setToolsSheetOpen(false)}>
          <div className="w-full max-w-md bg-white rounded-2xl p-5 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#071A3D]">الأدوات والخدمات الإضافية</h3>
              <button type="button" onClick={() => setToolsSheetOpen(false)} className="text-slate-400 hover:text-[#071A3D] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'قاموس المصطلحات', icon: BookA },
                { label: 'المكتبة المرئية', icon: Video },
                { label: 'المقالات الأكاديمية', icon: FileText },
                { label: 'جمعية INNOVA', icon: Users },
                { label: 'حاسبة المعدل', icon: Calculator },
                { label: 'مؤقت بومودورو', icon: Timer },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.label}
                    type="button"
                    onClick={() => {
                      setToolsSheetOpen(false);
                      onShowNotice(`فتح «${tool.label}»`);
                    }}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#071A3D] text-right cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#16958E] flex-shrink-0" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
