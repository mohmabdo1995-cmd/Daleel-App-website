import React, { useState } from 'react';
import { ArrowLeft, Menu, X, CheckCircle2, Play, Lock } from 'lucide-react';
import {
  ConceptProps,
  PREVIEW_MEDIA,
  PLATFORM_SERVICES,
  FEATURED_ARTICLES,
  PREVIEW_SUBJECTS,
  UNIVERSITY_ANNOUNCEMENTS,
  JOURNEY_NODES_SAMPLE,
  STUDENT_SAMPLE,
} from '../sharedPreviewData';

export const ConceptEditorialUniversity: React.FC<ConceptProps> = ({
  viewport,
  activePage,
  onNavigatePage,
  onShowNotice,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const isPortrait = viewport === 'portrait';
  const isLandscape = viewport === 'landscape';
  const isDesktop = viewport === 'desktop';

  const topNavItems: { label: string; page?: 'home' | 'subjects' | 'mcq' | 'journey' }[] = [
    { label: 'الرئيسية', page: 'home' },
    { label: 'المواد الدراسية', page: 'subjects' },
    { label: 'بنك الأسئلة', page: 'mcq' },
    { label: 'رحلتك في الطب', page: 'journey' },
    { label: 'المقالات' },
    { label: 'المصطلحات' },
  ];

  const handleNav = (item: { label: string; page?: 'home' | 'subjects' | 'mcq' | 'journey' }) => {
    setMenuOpen(false);
    if (item.page) onNavigatePage(item.page);
    else onShowNotice(`فتح صفحة «${item.label}» ضمن التخطيط التحريري`);
  };

  const renderHome = () => (
    <div>
      {/* Editorial Asymmetric Hero */}
      <section className={`border-b border-[#071A3D]/15 ${isPortrait ? 'py-8' : isLandscape ? 'py-5' : 'py-12 lg:py-16'}`}>
        <div className={`grid gap-8 items-end ${isDesktop ? 'grid-cols-12' : isLandscape ? 'grid-cols-12' : 'grid-cols-1'}`}>
          <div className={isPortrait ? 'space-y-5' : 'col-span-7 space-y-6'}>
            <p className="text-xs font-bold tracking-wide text-[#16958E]">
              الإصدار الأكاديمي · كلية الطب — جامعة وادي النيل
            </p>
            <h1
              className={`font-black text-[#071A3D] leading-[1.12] tracking-tight ${
                isPortrait ? 'text-3xl' : isLandscape ? 'text-2xl' : 'text-5xl xl:text-[3.5rem]'
              }`}
            >
              دليلك الهادئ لفهم الطب وتنظيم سنواتك الجامعية
            </h1>
            <p className={`${isPortrait ? 'text-sm' : 'text-base'} text-slate-600 leading-relaxed max-w-xl`}>
              منصة تحريرية تجمع المقررات الأساسية والسريرية، بنك الأسئلة، فهرس المصطلحات، ومسار التعلم التفاعلي بعيداً عن الضوضاء البصرية.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={() => onNavigatePage('subjects')}
                className="pb-1.5 border-b-2 border-[#071A3D] text-sm font-extrabold text-[#071A3D] hover:text-[#16958E] hover:border-[#16958E] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>تصفّح المقررات والمراجع</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('journey')}
                className="pb-1.5 border-b border-slate-300 text-sm font-bold text-slate-600 hover:text-[#071A3D] hover:border-[#071A3D] transition-colors cursor-pointer"
              >
                ادخل إلى رحلتك في الطب
              </button>
            </div>
          </div>

          <figure className={isPortrait ? '' : 'col-span-5'}>
            <div className="aspect-[4/3] overflow-hidden bg-slate-100">
              <img
                src={PREVIEW_MEDIA.studyEditorial}
                alt="أدوات الدراسة الطبية"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="text-[11px] text-slate-500 mt-2.5 flex items-center justify-between">
              <span>مجموعة العلوم الأساسية · Anatomy &amp; Physiology</span>
              <span className="font-mono">01</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Numbered Editorial Directory (Replaces Card Grid) */}
      <section className={`border-b border-[#071A3D]/15 ${isPortrait ? 'py-8' : 'py-12'}`}>
        <div className={`grid gap-8 ${isDesktop ? 'grid-cols-12' : 'grid-cols-1'}`}>
          <div className={isDesktop ? 'col-span-4' : ''}>
            <p className="text-xs font-bold text-[#16958E]">فهرس المنصة</p>
            <h2 className={`${isPortrait ? 'text-2xl' : 'text-3xl'} font-extrabold text-[#071A3D] mt-2 leading-tight`}>
              اثنتا عشرة خدمة، بلا تشتيت
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              تنظيم صريح بأسلوب الكتّيبات الجامعية: اختر الخدمة مباشرة من الفهرس دون التنقل عبر عشرات المربعات.
            </p>
          </div>

          <div className={`${isDesktop ? 'col-span-8' : ''} divide-y divide-[#071A3D]/12 border-t border-b border-[#071A3D]/12`}>
            {PLATFORM_SERVICES.slice(0, 8).map((svc, i) => (
              <button
                key={svc.id}
                type="button"
                onClick={() => {
                  if (svc.page) onNavigatePage(svc.page);
                  else onShowNotice(`فتح «${svc.label}»`);
                }}
                className="w-full py-4 flex items-baseline justify-between gap-4 text-right group cursor-pointer hover:bg-[#071A3D]/[0.02] px-1 transition-colors"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-mono text-xs font-bold text-[#16958E] tabular-nums w-6 flex-shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <span className="text-base font-extrabold text-[#071A3D] group-hover:text-[#16958E] transition-colors">
                      {svc.label}
                    </span>
                    {!isPortrait && (
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{svc.shortDesc}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs font-mono text-slate-400 tabular-nums">{svc.metric}</span>
                  <ArrowLeft className="w-4 h-4 text-slate-300 group-hover:text-[#16958E] group-hover:-translate-x-0.5 transition-all" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Feature Articles + University Bulletins */}
      <section className={isPortrait ? 'py-8' : 'py-12'}>
        <div className={`grid gap-10 ${isDesktop ? 'grid-cols-12' : 'grid-cols-1'}`}>
          <div className={`${isDesktop ? 'col-span-7' : ''} space-y-8`}>
            <p className="text-xs font-bold text-[#16958E] border-b border-[#071A3D]/15 pb-3">
              مقالات وإرشادات مختارة
            </p>
            {FEATURED_ARTICLES.map((art) => (
              <article
                key={art.id}
                onClick={() => onShowNotice(`قراءة المقال: ${art.title}`)}
                className="group cursor-pointer pb-6 border-b border-[#071A3D]/10 last:border-b-0"
              >
                <p className="text-[11px] font-semibold text-slate-500">
                  {art.category} · {art.readTime} · {art.author}
                </p>
                <h3 className={`${isPortrait ? 'text-lg' : 'text-xl'} font-extrabold text-[#071A3D] mt-2 leading-snug group-hover:text-[#16958E] transition-colors`}>
                  {art.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{art.summary}</p>
              </article>
            ))}
          </div>

          <aside className={`${isDesktop ? 'col-span-5' : ''} space-y-6`}>
            <p className="text-xs font-bold text-[#16958E] border-b border-[#071A3D]/15 pb-3">
              نشرة الكلية والإعلانات
            </p>
            <div className="divide-y divide-[#071A3D]/10">
              {UNIVERSITY_ANNOUNCEMENTS.map((ann) => (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => onShowNotice(ann.title)}
                  className="w-full text-right py-4 first:pt-0 hover:opacity-75 transition-opacity cursor-pointer"
                >
                  <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {ann.date} · {ann.source}
                  </p>
                  <h4 className="text-sm font-extrabold text-[#071A3D] mt-1 leading-relaxed">
                    {ann.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ann.excerpt}</p>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );

  const renderSubjects = () => (
    <div className="py-10 space-y-8">
      <div className="border-b border-[#071A3D]/15 pb-6">
        <p className="text-xs font-bold text-[#16958E]">الدليل الأكاديمي</p>
        <h1 className="text-3xl font-black text-[#071A3D] mt-1">فهرس المقررات الطبية</h1>
      </div>
      <div className="divide-y divide-[#071A3D]/15">
        {PREVIEW_SUBJECTS.map((sub, idx) => (
          <div
            key={sub.id}
            onClick={() => onShowNotice(`فتح صفحة مقرر ${sub.nameAr}`)}
            className="py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 cursor-pointer group"
          >
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-xs text-[#16958E] font-bold">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-xl font-extrabold text-[#071A3D] group-hover:text-[#16958E] transition-colors">
                  {sub.nameAr}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {sub.nameEn} · {sub.year} · الموضوع التالي: {sub.nextTopic}
                </p>
              </div>
            </div>
            <p className="text-xs font-mono text-slate-500 tabular-nums sm:text-left">
              {sub.lectures} محاضرة · {sub.questions} سؤالاً · {sub.progress}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMcq = () => (
    <div className="py-10 max-w-3xl space-y-8">
      <div className="border-b border-[#071A3D]/15 pb-6 space-y-3">
        <p className="text-xs font-bold text-[#16958E]">اختبار المعرفة</p>
        <h1 className="text-3xl font-black text-[#071A3D]">بنك الأسئلة MCQ</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          اختر المواد التي ترغب باختبار نفسك فيها، ثم ابدأ جلسة مركّزة مع تحليل واضح للإجابات الصحيحة والخاطئة.
        </p>
        <button
          type="button"
          onClick={() => onShowNotice('تم الانتقال لإعداد اختبار MCQ')}
          className="pt-2 pb-1 border-b-2 border-[#071A3D] text-sm font-extrabold text-[#071A3D] hover:text-[#16958E] hover:border-[#16958E] inline-flex items-center gap-2 cursor-pointer"
        >
          <span>متابعة إعداد الاختبار</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
      <div className="divide-y divide-[#071A3D]/12">
        {PREVIEW_SUBJECTS.map((sub) => (
          <div key={sub.id} className="py-4 flex items-center justify-between">
            <div>
              <p className="text-base font-extrabold text-[#071A3D]">{sub.nameAr}</p>
              <p className="text-xs text-slate-500 tabular-nums">{sub.questions} سؤالاً · {sub.nameEn}</p>
            </div>
            <button
              type="button"
              onClick={() => onShowNotice(`أضيفت مادة ${sub.nameAr} للجلسة`)}
              className="text-xs font-bold text-[#16958E] hover:underline cursor-pointer"
            >
              إضافة للجلسة
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderJourney = () => (
    <div className="py-10 max-w-3xl space-y-8">
      <div className="border-b border-[#071A3D]/15 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#16958E]">مسار التعلّم</p>
          <h1 className="text-3xl font-black text-[#071A3D] mt-1">رحلتك في الطب</h1>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            أتممت {STUDENT_SAMPLE.completedLessons} من {STUDENT_SAMPLE.totalLessons} درساً · {STUDENT_SAMPLE.xp} XP
          </p>
        </div>
        <button
          type="button"
          onClick={() => onShowNotice('فتح الدرس الحالي: الضفيرة العضدية')}
          className="pb-1 border-b-2 border-[#071A3D] text-sm font-extrabold text-[#071A3D] hover:text-[#16958E] cursor-pointer self-start"
        >
          متابعة الدرس الحالي
        </button>
      </div>
      <div className="divide-y divide-[#071A3D]/12">
        {JOURNEY_NODES_SAMPLE.map((node) => (
          <div
            key={node.id}
            onClick={() => onShowNotice(`فتح الدرس: ${node.title}`)}
            className="py-4 flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {node.status === 'done' && <CheckCircle2 className="w-4 h-4 text-[#16958E]" />}
              {node.status === 'current' && <Play className="w-4 h-4 text-[#071A3D]" />}
              {node.status === 'locked' && <Lock className="w-4 h-4 text-slate-300" />}
              <div>
                <p className="text-[11px] text-slate-500">{node.unit} · {node.typeSummary}</p>
                <p className="text-base font-extrabold text-[#071A3D]">{node.title}</p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">+{node.xp} XP</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-full bg-[#FAFBF8] text-[#071A3D]">
      {/* Broadsheet Minimal Header */}
      <header className="sticky top-0 z-20 bg-[#FAFBF8]/95 backdrop-blur border-b border-[#071A3D]/15 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <img src={PREVIEW_MEDIA.logo} alt="دليلك الجامعي" className="w-8 h-8 object-contain" />
            <span className="text-base font-black tracking-tight text-[#071A3D]">دليلك الجامعي</span>
          </button>

          {!isPortrait ? (
            <nav className="flex items-center gap-6 text-xs font-bold">
              {topNavItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item)}
                  className={`pb-0.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    item.page === activePage
                      ? 'border-[#071A3D] text-[#071A3D]'
                      : 'border-transparent text-slate-500 hover:text-[#071A3D]'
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

          {isDesktop && (
            <button
              type="button"
              onClick={() => onShowNotice('تسجيل الدخول عبر حساب الطالب')}
              className="text-xs font-bold text-[#071A3D] hover:text-[#16958E] cursor-pointer whitespace-nowrap"
            >
              {STUDENT_SAMPLE.shortName} · حسابي
            </button>
          )}
        </div>

        {isPortrait && menuOpen && (
          <nav className="py-4 border-t border-[#071A3D]/10 flex flex-col gap-3">
            {topNavItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item)}
                className={`text-right text-sm font-bold cursor-pointer ${
                  item.page === activePage ? 'text-[#16958E]' : 'text-[#071A3D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {activePage === 'home' && renderHome()}
        {activePage === 'subjects' && renderSubjects()}
        {activePage === 'mcq' && renderMcq()}
        {activePage === 'journey' && renderJourney()}
      </div>

      <footer className="border-t border-[#071A3D]/15 mt-8 py-8 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>دليلك الجامعي — كلية الطب، جامعة وادي النيل</p>
          <p className="font-mono">B · Editorial University</p>
        </div>
      </footer>
    </div>
  );
};
