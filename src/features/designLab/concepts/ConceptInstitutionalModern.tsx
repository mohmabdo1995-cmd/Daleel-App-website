import React, { useState } from 'react';
import { ArrowLeft, Menu, X, CheckCircle2, Play, Lock } from 'lucide-react';
import {
  ConceptProps,
  PREVIEW_MEDIA,
  UNIVERSITY_ANNOUNCEMENTS,
  PREVIEW_SUBJECTS,
  TODAY_LECTURES,
  JOURNEY_NODES_SAMPLE,
  STUDENT_SAMPLE,
} from '../sharedPreviewData';

export const ConceptInstitutionalModern: React.FC<ConceptProps> = ({
  viewport,
  activePage,
  onNavigatePage,
  onShowNotice,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const isPortrait = viewport === 'portrait';
  const isLandscape = viewport === 'landscape';
  const isDesktop = viewport === 'desktop';

  const navItems: { label: string; page?: 'home' | 'subjects' | 'mcq' | 'journey' }[] = [
    { label: 'الرئيسية', page: 'home' },
    { label: 'البرامج والمواد', page: 'subjects' },
    { label: 'بنك الأسئلة', page: 'mcq' },
    { label: 'رحلتك في الطب', page: 'journey' },
    { label: 'عن الكلية' },
    { label: 'جمعية INNOVA' },
  ];

  const renderHome = () => (
    <div>
      {/* Full-Bleed Architectural Hero */}
      <section className="relative bg-[#071A3D] text-white overflow-hidden">
        <img
          src={PREVIEW_MEDIA.campusHero}
          alt="كلية الطب — جامعة وادي النيل"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#071A3D]/95 via-[#071A3D]/75 to-[#071A3D]/40" />
        <div className={`relative max-w-6xl mx-auto px-5 sm:px-8 ${isPortrait ? 'py-12' : isLandscape ? 'py-8' : 'py-20 lg:py-24'}`}>
          <div className="max-w-2xl space-y-5">
            <p className="text-xs font-bold tracking-wide text-[#BCEBFF]">
              كلية الطب والعلوم الصحية · جامعة وادي النيل
            </p>
            <h1 className={`${isPortrait ? 'text-2xl' : isLandscape ? 'text-2xl' : 'text-4xl lg:text-5xl'} font-black leading-[1.18]`}>
              المرجع الأكاديمي الرقمي لطلاب الطب في جامعة وادي النيل
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              منصة جامعية موحّدة تنظّم المقررات الدراسية، المصادر العلمية، اختبارات التقييم الذاتي، والأخبار الأكاديمية وفق معايير واضحة ورصينة.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigatePage('subjects')}
                className="h-11 px-6 bg-[#16958E] hover:bg-[#127d77] text-white text-xs font-extrabold rounded-md transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <span>دليل المواد والمصادر</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('journey')}
                className="h-11 px-6 border border-white/40 hover:bg-white/10 text-white text-xs font-extrabold rounded-md transition-colors cursor-pointer"
              >
                بوابة رحلتك في الطب
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Figures Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className={`max-w-6xl mx-auto px-5 sm:px-8 grid divide-slate-200 ${isPortrait ? 'grid-cols-2 divide-y' : 'grid-cols-4 divide-x divide-x-reverse'}`}>
          {[
            { num: '11', label: 'مقرراً طبياً معتمداً' },
            { num: '8,000+', label: 'مصطلح طبي مفهرس' },
            { num: '13', label: 'نمطاً للتحديات التفاعلية' },
            { num: '6', label: 'سنوات دراسية مغطاة' },
          ].map((stat) => (
            <div key={stat.label} className="py-5 px-4 text-center">
              <p className="text-2xl font-black font-mono tabular-nums text-[#071A3D]">{stat.num}</p>
              <p className="text-xs text-slate-600 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Three Academic Pillars */}
      <section className={`max-w-6xl mx-auto px-5 sm:px-8 ${isPortrait ? 'py-10' : 'py-16'}`}>
        <div className="mb-8 pb-4 border-b border-slate-200 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#16958E]">الركائز الأكاديمية</p>
            <h2 className="text-2xl font-black text-[#071A3D] mt-1">خدمات المنصة الرئيسية</h2>
          </div>
        </div>
        <div className={`grid gap-8 ${isPortrait ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {[
            {
              title: 'المناهج والمكتبة الرقمية',
              desc: 'تغطية شاملة لمواد العلوم الأساسية والسريرية مع الكتب المعتمدة والملخصات وقنوات التلجرام الرسمية.',
              cta: 'تصفّح المقررات',
              page: 'subjects' as const,
            },
            {
              title: 'التقييم وبنك الأسئلة',
              desc: 'جلسات تدريب مخصصة بنظام MCQ تغطي 11 مادة طبية مع مراجعة منهجية للإجابات والأخطاء الشائعة.',
              cta: 'دخول بنك الأسئلة',
              page: 'mcq' as const,
            },
            {
              title: 'رحلتك في الطب',
              desc: 'مسار تعلّم متدرّج عبر الفصول والسنوات يبني الفهم السريري عبر أنشطة تفاعلية قصيرة ومركّزة.',
              cta: 'استعراض المسار',
              page: 'journey' as const,
            },
          ].map((pillar) => (
            <div key={pillar.title} className="flex flex-col justify-between pt-5 border-t-2 border-[#071A3D]">
              <div>
                <h3 className="text-lg font-extrabold text-[#071A3D]">{pillar.title}</h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{pillar.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigatePage(pillar.page)}
                className="mt-5 text-xs font-extrabold text-[#16958E] hover:text-[#071A3D] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                <span>{pillar.cta}</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* University Life Split + Announcements */}
      <section className="bg-[#F4F6F9] border-t border-slate-200 py-12">
        <div className={`max-w-6xl mx-auto px-5 sm:px-8 grid gap-10 items-start ${isDesktop ? 'grid-cols-12' : 'grid-cols-1'}`}>
          <div className={isDesktop ? 'col-span-6' : ''}>
            <div className="aspect-[16/10] overflow-hidden bg-slate-200">
              <img
                src={PREVIEW_MEDIA.lectureHall}
                alt="قاعات المحاضرات"
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="text-lg font-extrabold text-[#071A3D] mt-4">
              الجدول الأكاديمي والمحاضرات اليومية
            </h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              تنظيم مركزي لمواعيد المحاضرات العملية والنظرية وتنبيهات التغيير الصادرة عن الأقسام العلمية.
            </p>
            <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
              {TODAY_LECTURES.slice(0, 2).map((l) => (
                <div key={l.id} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#071A3D]">{l.title}</span>
                  <span className="font-mono text-slate-500 tabular-nums">{l.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`${isDesktop ? 'col-span-6' : ''} space-y-4`}>
            <p className="text-xs font-bold text-[#16958E]">الأخبار والإعلانات الرسمية</p>
            <h3 className="text-2xl font-black text-[#071A3D]">آخر مستجدات الكلية والمنصة</h3>
            <div className="divide-y divide-slate-200 border-t border-slate-300">
              {UNIVERSITY_ANNOUNCEMENTS.map((ann) => (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => onShowNotice(ann.title)}
                  className="w-full text-right py-4 hover:opacity-75 transition-opacity cursor-pointer"
                >
                  <p className="text-[11px] text-slate-500 font-semibold">
                    {ann.date} · {ann.source}
                  </p>
                  <p className="text-sm font-extrabold text-[#071A3D] mt-1">{ann.title}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ann.excerpt}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderSubjects = () => (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div className="pb-4 border-b-2 border-[#071A3D]">
        <p className="text-xs font-bold text-[#16958E]">الدليل الأكاديمي الرسمي</p>
        <h1 className="text-2xl font-black text-[#071A3D] mt-1">المقررات الدراسية المعتمدة</h1>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {PREVIEW_SUBJECTS.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => onShowNotice(`فتح مقرر ${sub.nameAr}`)}
            className="text-right pt-4 border-t border-slate-300 hover:border-[#16958E] transition-colors cursor-pointer"
          >
            <p className="text-[11px] text-slate-500">{sub.year} · {sub.category}</p>
            <h3 className="text-base font-extrabold text-[#071A3D] mt-1">{sub.nameAr}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{sub.nameEn}</p>
            <p className="text-xs text-slate-600 mt-2 tabular-nums">
              {sub.lectures} محاضرة · {sub.questions} سؤالاً
            </p>
          </button>
        ))}
      </div>
    </section>
  );

  const renderMcq = () => (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div className="pb-4 border-b-2 border-[#071A3D] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#16958E]">التقييم الذاتي</p>
          <h1 className="text-2xl font-black text-[#071A3D] mt-1">بنك الأسئلة MCQ</h1>
        </div>
        <button
          type="button"
          onClick={() => onShowNotice('بدء إعداد جلسة اختبار رسمية')}
          className="h-10 px-5 bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold rounded-md cursor-pointer self-start"
        >
          متابعة إعداد الاختبار
        </button>
      </div>
      <div className="divide-y divide-slate-200 border-b border-slate-200">
        {PREVIEW_SUBJECTS.map((sub) => (
          <div key={sub.id} className="py-3.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-[#071A3D]">{sub.nameAr}</p>
              <p className="text-xs text-slate-500 tabular-nums">{sub.nameEn} · {sub.questions} سؤالاً</p>
            </div>
            <button
              type="button"
              onClick={() => onShowNotice(`تحديد ${sub.nameAr}`)}
              className="text-xs font-bold text-[#16958E] hover:underline cursor-pointer"
            >
              تحديد المادة
            </button>
          </div>
        ))}
      </div>
    </section>
  );

  const renderJourney = () => (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div className="pb-4 border-b-2 border-[#071A3D]">
        <p className="text-xs font-bold text-[#16958E]">برنامج التعلّم التفاعلي</p>
        <h1 className="text-2xl font-black text-[#071A3D] mt-1">رحلتك في الطب</h1>
        <p className="text-xs text-slate-500 mt-1 tabular-nums">
          أنجزت {STUDENT_SAMPLE.completedLessons} من {STUDENT_SAMPLE.totalLessons} درساً · {STUDENT_SAMPLE.xp} XP
        </p>
      </div>
      <div className="divide-y divide-slate-200">
        {JOURNEY_NODES_SAMPLE.map((n) => (
          <div key={n.id} onClick={() => onShowNotice(`فتح الدرس: ${n.title}`)} className="py-4 flex items-center justify-between cursor-pointer">
            <div className="flex items-center gap-3">
              {n.status === 'done' && <CheckCircle2 className="w-4 h-4 text-[#16958E]" />}
              {n.status === 'current' && <Play className="w-4 h-4 text-[#071A3D]" />}
              {n.status === 'locked' && <Lock className="w-4 h-4 text-slate-300" />}
              <div>
                <p className="text-sm font-bold text-[#071A3D]">{n.title}</p>
                <p className="text-xs text-slate-500">{n.unit} · {n.typeSummary}</p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">+{n.xp} XP</span>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div dir="rtl" className="min-h-full bg-white text-[#071A3D] flex flex-col">
      {/* Institutional Top Utility Band */}
      {!isPortrait && (
        <div className="bg-[#071A3D] text-[#BCEBFF] text-[11px] px-5 sm:px-8">
          <div className="max-w-6xl mx-auto h-8 flex items-center justify-between">
            <span>جامعة وادي النيل — كلية الطب والعلوم الصحية</span>
            <span>دليلك الجامعي · بوابة الطالب الرسمية</span>
          </div>
        </div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <img src={PREVIEW_MEDIA.logo} alt="دليلك الجامعي" className="w-9 h-9 object-contain" />
            <div className="text-right leading-tight">
              <p className="text-sm font-black text-[#071A3D]">دليلك الجامعي</p>
              <p className="text-[10px] font-semibold text-slate-500">Nile Valley Medical Portal</p>
            </div>
          </button>

          {!isPortrait ? (
            <nav className="flex items-center gap-5 text-xs font-bold">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => (item.page ? onNavigatePage(item.page) : onShowNotice(`فتح قسم «${item.label}»`))}
                  className={`py-5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    item.page === activePage
                      ? 'border-[#16958E] text-[#071A3D]'
                      : 'border-transparent text-slate-600 hover:text-[#071A3D]'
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
              className="w-9 h-9 flex items-center justify-center text-[#071A3D] cursor-pointer"
              aria-label="القائمة"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>

        {isPortrait && menuOpen && (
          <nav className="py-3 border-t border-slate-100 flex flex-col gap-2.5">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  if (item.page) onNavigatePage(item.page);
                  else onShowNotice(`فتح «${item.label}»`);
                }}
                className={`text-right text-sm font-bold py-1 cursor-pointer ${
                  item.page === activePage ? 'text-[#16958E]' : 'text-[#071A3D]'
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

      {/* Institutional Footer */}
      <footer className="bg-[#071A3D] text-slate-300 px-5 sm:px-8 py-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-extrabold text-white text-sm">دليلك الجامعي — كلية الطب</p>
            <p className="text-slate-400 mt-1">جامعة وادي النيل · جميع الحقوق الأكاديمية محفوظة للطلاب</p>
          </div>
          <p className="font-mono text-[#BCEBFF]">D · Institutional Modern</p>
        </div>
      </footer>
    </div>
  );
};
