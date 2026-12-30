import React, { useState } from 'react';
import {
  ArrowLeft,
  Compass,
  ClipboardCheck,
  BookOpen,
  BookA,
  Calendar,
  Video,
  Calculator,
  Timer,
  Users,
  Menu,
  X,
  CheckCircle2,
  Play,
  Lock,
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

export const ConceptModernModular: React.FC<ConceptProps> = ({
  viewport,
  activePage,
  onNavigatePage,
  onShowNotice,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const isPortrait = viewport === 'portrait';
  const isLandscape = viewport === 'landscape';
  const isDesktop = viewport === 'desktop';

  const shortcuts = [
    { label: 'المواد الدراسية', icon: BookOpen, action: () => onNavigatePage('subjects') },
    { label: 'بنك الأسئلة', icon: ClipboardCheck, action: () => onNavigatePage('mcq') },
    { label: 'رحلتك في الطب', icon: Compass, action: () => onNavigatePage('journey') },
    { label: 'الجدول', icon: Calendar, action: () => onShowNotice('فتح الجدول الدراسي') },
    { label: 'المصطلحات', icon: BookA, action: () => onShowNotice('فتح فهرس المصطلحات الطبية') },
    { label: 'الفيديوهات', icon: Video, action: () => onShowNotice('فتح المكتبة المرئية') },
    { label: 'INNOVA', icon: Users, action: () => onShowNotice('فتح صفحة جمعية INNOVA') },
    { label: 'حاسبة GPA', icon: Calculator, action: () => onShowNotice('فتح حاسبة المعدل التراكمي') },
  ];

  const renderHome = () => (
    <div>
      {/* Band 1: Asymmetric Welcome Module (White) */}
      <section className={`bg-white ${isPortrait ? 'py-7' : isLandscape ? 'py-5' : 'py-10 lg:py-12'}`}>
        <div className={`max-w-6xl mx-auto px-5 sm:px-8 grid gap-6 items-center ${isDesktop ? 'grid-cols-12' : isLandscape ? 'grid-cols-12' : 'grid-cols-1'}`}>
          <div className={isPortrait ? 'space-y-4' : 'col-span-7 space-y-4'}>
            <p className="text-xs font-bold text-[#16958E]">
              {STUDENT_SAMPLE.yearLabel} · أهلاً {STUDENT_SAMPLE.shortName}
            </p>
            <h1 className={`${isPortrait ? 'text-2xl' : isLandscape ? 'text-2xl' : 'text-4xl'} font-black text-[#071A3D] leading-[1.18]`}>
              مساحتك المرنة للدراسة والمراجعة اليومية
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              وصول مباشر إلى مسارك التفاعلي، اختبارات بنك الأسئلة، جدول اليوم، وموادك دون تكدّس البطاقات المتكررة.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigatePage('journey')}
                className="h-10 px-5 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <span>متابعة رحلتك</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('mcq')}
                className="h-10 px-5 rounded-xl border border-slate-300 hover:border-[#071A3D] text-[#071A3D] text-xs font-bold transition-colors cursor-pointer"
              >
                اختبار MCQ سريع
              </button>
            </div>
          </div>

          <div className={isPortrait ? '' : 'col-span-5'}>
            <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100">
              <img
                src={PREVIEW_MEDIA.campusHero}
                alt="جامعة وادي النيل"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Compact Unboxed Service Shortcut Rail (Cool Slate Band) */}
      <section className="bg-[#F2F6F8] border-y border-slate-200/80 py-4">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className={`flex items-center gap-2 overflow-x-auto no-scrollbar ${isDesktop ? 'justify-between' : ''}`}>
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex-shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white text-xs font-bold text-[#071A3D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Icon className="w-4 h-4 text-[#16958E]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Full-Width Featured Spotlight Band (Deep Navy — breaks Box Soup!) */}
      <section className={`bg-[#071A3D] text-white ${isPortrait ? 'py-8' : 'py-12'}`}>
        <div className={`max-w-6xl mx-auto px-5 sm:px-8 grid gap-8 ${isPortrait ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {/* Featured Module 1: Journey */}
          <div className="space-y-4">
            <p className="text-xs font-bold text-[#BCEBFF]">وحدة بارزة · رحلتك في الطب</p>
            <h2 className="text-2xl font-extrabold leading-snug">
              الضفيرة العضدية وإصابات الأعصاب
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed tabular-nums">
              أكملت {STUDENT_SAMPLE.completedLessons} من {STUDENT_SAMPLE.totalLessons} درساً · {STUDENT_SAMPLE.xp} XP · سلسلة {STUDENT_SAMPLE.streakDays} يوماً متواصلاً.
            </p>
            <div className="h-1.5 w-full max-w-sm bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#16958E]"
                style={{ width: `${Math.round((STUDENT_SAMPLE.completedLessons / STUDENT_SAMPLE.totalLessons) * 100)}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('journey')}
              className="inline-flex items-center gap-2 text-xs font-extrabold text-[#BCEBFF] hover:text-white cursor-pointer pt-1"
            >
              <span>دخول المسار التفاعلي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Featured Module 2: MCQ */}
          <div className={`space-y-4 ${isPortrait ? 'pt-6 border-t border-white/15' : 'pr-8 border-r border-white/15'}`}>
            <p className="text-xs font-bold text-[#BCEBFF]">وحدة بارزة · بنك الأسئلة MCQ</p>
            <h2 className="text-2xl font-extrabold leading-snug">
              {STUDENT_SAMPLE.solvedQuestions} سؤالاً محلولاً بدقة {STUDENT_SAMPLE.accuracy}%
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              أنشئ اختباراً مخصصاً من 11 مادة طبية وركّز على الأسئلة التي أخطأت فيها سابقاً قبل الامتحان النصفي.
            </p>
            <button
              type="button"
              onClick={() => onNavigatePage('mcq')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16958E] hover:bg-[#127d77] text-white text-xs font-bold cursor-pointer"
            >
              <span>متابعة إعداد الاختبار</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Band 4: Horizontal Subject Strip (White) */}
      <section className={`bg-white ${isPortrait ? 'py-8' : 'py-12'} border-b border-slate-200`}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold text-[#16958E]">تصفّح حسب المادة</p>
              <h2 className="text-xl font-extrabold text-[#071A3D] mt-0.5">المقررات الدراسية النشطة</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('subjects')}
              className="text-xs font-bold text-[#071A3D] hover:text-[#16958E] cursor-pointer"
            >
              عرض جميع المواد
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {PREVIEW_SUBJECTS.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onNavigatePage('subjects')}
                className="w-56 flex-shrink-0 text-right p-4 rounded-xl bg-[#F6F8FA] hover:bg-[#BCEBFF]/25 transition-colors cursor-pointer space-y-2"
              >
                <p className="text-[11px] font-semibold text-slate-500">{sub.year} · {sub.category}</p>
                <p className="text-sm font-extrabold text-[#071A3D]">{sub.nameAr}</p>
                <p className="text-[11px] text-slate-500 truncate">{sub.nextTopic}</p>
                <div className="pt-1 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-[#16958E]" style={{ width: `${sub.progress}%` }} />
                  </div>
                  <span className="text-[11px] font-mono font-bold tabular-nums text-[#071A3D]">
                    {sub.progress}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Band 5: Asymmetric Schedule + Announcements + Tools (Light Surface) */}
      <section className={`bg-[#F7F9FB] ${isPortrait ? 'py-8' : 'py-12'}`}>
        <div className={`max-w-6xl mx-auto px-5 sm:px-8 grid gap-10 ${isDesktop ? 'grid-cols-12' : 'grid-cols-1'}`}>
          <div className={isDesktop ? 'col-span-7' : ''}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#071A3D]">جدول محاضرات اليوم</h2>
              <button
                type="button"
                onClick={() => onShowNotice('فتح الجدول الدراسي الكامل')}
                className="text-xs font-bold text-[#16958E] cursor-pointer"
              >
                الأسبوع الكامل
              </button>
            </div>
            <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {TODAY_LECTURES.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onShowNotice(`${l.title} · ${l.hall}`)}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-right hover:bg-white/70 px-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-mono text-xs font-bold tabular-nums text-[#16958E] w-12 flex-shrink-0">
                      {l.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#071A3D] truncate">{l.title}</p>
                      <p className="text-[11px] text-slate-500">{l.hall} · {l.doctor}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 flex-shrink-0">{l.type}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={`${isDesktop ? 'col-span-5' : ''} space-y-6`}>
            <div>
              <h2 className="text-lg font-extrabold text-[#071A3D] mb-4">إعلانات الكلية</h2>
              <div className="divide-y divide-slate-200 border-t border-slate-200">
                {UNIVERSITY_ANNOUNCEMENTS.map((ann) => (
                  <button
                    key={ann.id}
                    type="button"
                    onClick={() => onShowNotice(ann.title)}
                    className="w-full text-right py-3.5 hover:opacity-75 transition-opacity cursor-pointer"
                  >
                    <p className="text-[11px] text-slate-500">{ann.source} · {ann.date}</p>
                    <p className="text-xs font-bold text-[#071A3D] mt-1 leading-relaxed">{ann.title}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => onShowNotice('فتح مؤقت بومودورو')}
                className="flex-1 h-10 rounded-xl bg-white border border-slate-200 hover:border-[#16958E] text-xs font-bold text-[#071A3D] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Timer className="w-4 h-4 text-[#16958E]" />
                <span>بومودورو</span>
              </button>
              <button
                type="button"
                onClick={() => onShowNotice('فتح حاسبة المعدل التراكمي')}
                className="flex-1 h-10 rounded-xl bg-white border border-slate-200 hover:border-[#16958E] text-xs font-bold text-[#071A3D] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calculator className="w-4 h-4 text-[#16958E]" />
                <span>حاسبة GPA</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderSubjects = () => (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div>
        <p className="text-xs font-bold text-[#16958E]">المقررات والمكتبة الرقمية</p>
        <h1 className="text-2xl font-black text-[#071A3D] mt-1">جميع المواد الدراسية</h1>
      </div>
      <div className={`grid gap-4 ${isPortrait ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-3'}`}>
        {PREVIEW_SUBJECTS.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => onShowNotice(`فتح مقرر ${sub.nameAr}`)}
            className="text-right p-5 rounded-2xl bg-[#F6F8FA] hover:bg-[#BCEBFF]/25 transition-colors cursor-pointer space-y-2"
          >
            <p className="text-[11px] font-semibold text-slate-500">{sub.year} · {sub.category}</p>
            <h3 className="text-base font-extrabold text-[#071A3D]">{sub.nameAr}</h3>
            <p className="text-xs text-slate-500">{sub.nameEn} · {sub.lectures} محاضرة</p>
            <div className="pt-2 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#16958E]" style={{ width: `${sub.progress}%` }} />
              </div>
              <span className="text-xs font-mono font-bold tabular-nums text-[#071A3D]">{sub.progress}%</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );

  const renderMcq = () => (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#16958E]">التدريب الذاتي</p>
          <h1 className="text-2xl font-black text-[#071A3D] mt-1">بنك الأسئلة MCQ</h1>
        </div>
        <button
          type="button"
          onClick={() => onShowNotice('بدء إعداد جلسة MCQ')}
          className="h-10 px-5 rounded-xl bg-[#16958E] hover:bg-[#127d77] text-white text-xs font-bold cursor-pointer self-start"
        >
          متابعة إعداد الاختبار
        </button>
      </div>
      <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
        {PREVIEW_SUBJECTS.map((sub) => (
          <div key={sub.id} className="py-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-[#071A3D]">{sub.nameAr}</p>
              <p className="text-xs text-slate-500 tabular-nums">{sub.questions} سؤالاً · الجاهزية {sub.progress}%</p>
            </div>
            <button
              type="button"
              onClick={() => onShowNotice(`تحديد ${sub.nameAr}`)}
              className="px-3.5 py-1.5 rounded-lg bg-[#F2F6F8] hover:bg-[#071A3D] hover:text-white text-xs font-bold text-[#071A3D] transition-colors cursor-pointer"
            >
              تحديد
            </button>
          </div>
        ))}
      </div>
    </section>
  );

  const renderJourney = () => (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div className="rounded-2xl bg-[#071A3D] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#BCEBFF]">مسارك النشط</p>
          <h1 className="text-2xl font-black mt-1">رحلتك في الطب</h1>
          <p className="text-xs text-slate-300 mt-1 tabular-nums">
            {STUDENT_SAMPLE.completedLessons} من {STUDENT_SAMPLE.totalLessons} درساً · {STUDENT_SAMPLE.xp} XP
          </p>
        </div>
        <button
          type="button"
          onClick={() => onShowNotice('فتح الدرس الحالي')}
          className="h-10 px-5 rounded-xl bg-[#16958E] text-white text-xs font-bold cursor-pointer self-start"
        >
          استئناف التعلّم
        </button>
      </div>
      <div className="divide-y divide-slate-200">
        {JOURNEY_NODES_SAMPLE.map((node) => (
          <button
            key={node.id}
            type="button"
            onClick={() => onShowNotice(`فتح الدرس: ${node.title}`)}
            className="w-full py-4 flex items-center justify-between text-right hover:bg-slate-50 px-2 rounded-lg cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {node.status === 'done' && <CheckCircle2 className="w-5 h-5 text-[#16958E]" />}
              {node.status === 'current' && <Play className="w-5 h-5 text-[#071A3D]" />}
              {node.status === 'locked' && <Lock className="w-5 h-5 text-slate-300" />}
              <div>
                <p className="text-sm font-bold text-[#071A3D]">{node.title}</p>
                <p className="text-xs text-slate-500">{node.unit} · {node.typeSummary}</p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">+{node.xp} XP</span>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div dir="rtl" className="min-h-full bg-white text-[#071A3D] flex flex-col">
      {/* Clean Modern Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between gap-4">
          <button type="button" onClick={() => onNavigatePage('home')} className="flex items-center gap-2.5 cursor-pointer">
            <img src={PREVIEW_MEDIA.logo} alt="دليلك الجامعي" className="w-8 h-8 object-contain" />
            <span className="text-sm font-black text-[#071A3D]">دليلك الجامعي</span>
          </button>

          {!isPortrait ? (
            <nav className="flex items-center gap-1.5">
              {[
                { label: 'الرئيسية', page: 'home' as const },
                { label: 'المواد', page: 'subjects' as const },
                { label: 'بنك الأسئلة', page: 'mcq' as const },
                { label: 'رحلتك', page: 'journey' as const },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigatePage(item.page)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activePage === item.page
                      ? 'bg-[#071A3D] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#071A3D]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          ) : (
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="القائمة"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}

          {!isPortrait && (
            <button
              type="button"
              onClick={() => onShowNotice(`ملف الطالب: ${STUDENT_SAMPLE.name}`)}
              className="text-xs font-bold text-[#071A3D] hover:text-[#16958E] cursor-pointer whitespace-nowrap"
            >
              {STUDENT_SAMPLE.shortName} · GPA {STUDENT_SAMPLE.gpa}
            </button>
          )}
        </div>

        {isPortrait && menuOpen && (
          <nav className="py-3 border-t border-slate-100 flex flex-col gap-2">
            {[
              { label: 'الرئيسية', page: 'home' as const },
              { label: 'المواد الدراسية', page: 'subjects' as const },
              { label: 'بنك الأسئلة MCQ', page: 'mcq' as const },
              { label: 'رحلتك في الطب', page: 'journey' as const },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigatePage(item.page);
                }}
                className={`text-right py-1.5 text-sm font-bold cursor-pointer ${
                  activePage === item.page ? 'text-[#16958E]' : 'text-[#071A3D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <div className="flex-1">
        {activePage === 'home' && renderHome()}
        {activePage === 'subjects' && renderSubjects()}
        {activePage === 'mcq' && renderMcq()}
        {activePage === 'journey' && renderJourney()}
      </div>

      <footer className="border-t border-slate-200 bg-white py-6 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>دليلك الجامعي · كلية الطب — جامعة وادي النيل</span>
          <span className="font-mono">E · Modern Modular</span>
        </div>
      </footer>
    </div>
  );
};
