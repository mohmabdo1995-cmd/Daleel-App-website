import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Smartphone,
  Columns,
  ArrowRight,
  X,
  Check,
  LayoutGrid,
  ChevronLeft,
} from 'lucide-react';
import {
  CONCEPTS_META,
  COMPARISON_ROWS,
  ConceptId,
  PreviewPage,
  PreviewViewport,
} from './sharedPreviewData';
import { ConceptAcademicDashboard } from './concepts/ConceptAcademicDashboard';
import { ConceptEditorialUniversity } from './concepts/ConceptEditorialUniversity';
import { ConceptAppExperience } from './concepts/ConceptAppExperience';
import { ConceptInstitutionalModern } from './concepts/ConceptInstitutionalModern';
import { ConceptModernModular } from './concepts/ConceptModernModular';

interface DesignExplorationLabProps {
  onExit: () => void;
}

const PAGE_LABELS: { id: PreviewPage; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'subjects', label: 'المواد والمصادر' },
  { id: 'mcq', label: 'بنك الأسئلة' },
  { id: 'journey', label: 'رحلتك في الطب' },
];

export const DesignExplorationLab: React.FC<DesignExplorationLabProps> = ({ onExit }) => {
  const [activeConcept, setActiveConcept] = useState<ConceptId>('academic');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [activePage, setActivePage] = useState<PreviewPage>('home');
  const [showCompare, setShowCompare] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCompare) setShowCompare(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showCompare]);

  const showNotice = (message: string) => {
    setNotice(message);
  };

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(t);
  }, [notice]);

  const currentMeta = CONCEPTS_META.find((c) => c.id === activeConcept) || CONCEPTS_META[0];

  const renderConcept = () => {
    const props = {
      viewport,
      activePage,
      onNavigatePage: setActivePage,
      onShowNotice: showNotice,
    };
    switch (activeConcept) {
      case 'academic':
        return <ConceptAcademicDashboard {...props} />;
      case 'editorial':
        return <ConceptEditorialUniversity {...props} />;
      case 'app':
        return <ConceptAppExperience {...props} />;
      case 'institutional':
        return <ConceptInstitutionalModern {...props} />;
      case 'modular':
        return <ConceptModernModular {...props} />;
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] flex flex-col bg-[#0B1424] text-white overflow-hidden"
    >
      {/* Top Preview Control Bar */}
      <header className="flex-shrink-0 border-b border-white/10 bg-[#071A3D] px-3 sm:px-5">
        <div className="flex items-center justify-between gap-3 h-14 overflow-x-auto no-scrollbar">
          {/* Exit & Lab Identity */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-bold text-[#BCEBFF] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة للمنصة الحالية</span>
            </button>
            <span className="h-5 w-px bg-white/15 hidden sm:inline-block" aria-hidden="true" />
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap">
              <LayoutGrid className="w-3.5 h-3.5 text-[#16958E]" />
              <span className="font-bold text-white">مختبر التصاميم</span>
              <span className="text-slate-400">· وضع معاينة معزول</span>
            </div>
          </div>

          {/* Concept Selector (A - E) */}
          <nav className="flex items-center gap-1 flex-shrink-0" aria-label="اختيار اتجاه التصميم">
            {CONCEPTS_META.map((c) => {
              const active = c.id === activeConcept;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConcept(c.id)}
                  className={`h-8 px-2.5 sm:px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#16958E] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-85">{c.code}</span>
                  <span className="hidden sm:inline">{c.nameAr}</span>
                </button>
              );
            })}
          </nav>

          {/* Viewport Switcher & Compare */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex items-center bg-white/5 p-0.5 rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                title="سطح المكتب"
                className={`h-7 px-2 rounded-md inline-flex items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  viewport === 'desktop' ? 'bg-white text-[#071A3D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">سطح المكتب</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport('portrait')}
                title="جوال عمودي 390×844"
                className={`h-7 px-2 rounded-md inline-flex items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  viewport === 'portrait' ? 'bg-white text-[#071A3D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">عمودي</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport('landscape')}
                title="جوال أفقي 844×390"
                className={`h-7 px-2 rounded-md inline-flex items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  viewport === 'landscape' ? 'bg-white text-[#071A3D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 -rotate-90" />
                <span className="hidden xl:inline">أفقي</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowCompare(true)}
              className="h-8 px-2.5 rounded-lg border border-white/15 hover:bg-white/10 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Columns className="w-3.5 h-3.5 text-[#BCEBFF]" />
              <span className="hidden sm:inline">المقارنة</span>
            </button>
          </div>
        </div>

        {/* Sub-strip: Current Concept Brief & Internal Page Switcher */}
        <div className="flex items-center justify-between gap-4 py-2 border-t border-white/10 text-[11px] overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 text-slate-300 whitespace-nowrap">
            <span className="font-extrabold text-white">
              {currentMeta.code} · {currentMeta.nameAr}
            </span>
            <span className="text-slate-400">({currentMeta.nameEn})</span>
            <span className="hidden lg:inline text-slate-400">— {currentMeta.tagline}</span>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="text-slate-400 hidden md:inline">الصفحة المعروضة:</span>
            <div className="flex items-center gap-3">
              {PAGE_LABELS.map((p) => {
                const isActive = activePage === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePage(p.id)}
                    className={`pb-0.5 border-b-2 transition-colors font-bold cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[#16958E] text-white'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Preview Canvas Stage */}
      <main
        className={`flex-1 min-h-0 flex justify-center overflow-auto ${
          viewport === 'desktop'
            ? 'p-0 bg-white'
            : 'p-4 sm:p-6 bg-[#101B2E] items-center'
        }`}
      >
        {viewport === 'desktop' && (
          <div className="w-full h-full min-h-0 overflow-y-auto overflow-x-hidden bg-white text-[#071A3D]">
            {renderConcept()}
          </div>
        )}

        {viewport === 'portrait' && (
          <div className="flex flex-col items-center gap-3 my-auto">
            <div className="text-[11px] text-slate-400 font-mono tabular-nums">
              Mobile Portrait · 390 × 844
            </div>
            <div className="relative rounded-[2.2rem] bg-[#050A14] p-2.5 shadow-2xl border border-white/15">
              <div className="w-[390px] max-w-[calc(100vw-3rem)] h-[760px] max-h-[calc(100vh-11rem)] rounded-[1.6rem] overflow-y-auto overflow-x-hidden bg-white text-[#071A3D] relative">
                {renderConcept()}
              </div>
            </div>
          </div>
        )}

        {viewport === 'landscape' && (
          <div className="flex flex-col items-center gap-3 my-auto">
            <div className="text-[11px] text-slate-400 font-mono tabular-nums">
              Mobile Landscape · 844 × 390
            </div>
            <div className="relative rounded-[1.8rem] bg-[#050A14] p-2.5 shadow-2xl border border-white/15">
              <div className="w-[844px] max-w-[calc(100vw-3rem)] h-[390px] rounded-[1.2rem] overflow-y-auto overflow-x-hidden bg-white text-[#071A3D] relative">
                {renderConcept()}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Interactive Feedback Toast */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] bg-[#071A3D] text-white border border-white/15 px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl flex items-center gap-2 max-w-[90vw]"
        >
          <Check className="w-4 h-4 text-[#16958E] flex-shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Comparison Matrix Modal */}
      {showCompare && (
        <div
          className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCompare(false)}
        >
          <div
            className="bg-white text-[#071A3D] w-full max-w-6xl max-h-[88vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 flex-shrink-0">
              <div>
                <h2 className="text-lg font-extrabold text-[#071A3D]">
                  مقارنة الاتجاهات التصميمية الخمسة
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  تقييم شامل وفق 8 معايير عملية لمنصة «دليلك الجامعي» — لم يُطبّق أي تصميم على النسخة الفعلية
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="إغلاق المقارنة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b-2 border-[#071A3D]">
                      <th className="py-3 px-3 text-xs font-extrabold text-[#071A3D] w-44">
                        المعيار
                      </th>
                      {CONCEPTS_META.map((c) => (
                        <th key={c.id} className="py-3 px-3 text-xs font-extrabold text-[#071A3D]">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveConcept(c.id);
                              setShowCompare(false);
                            }}
                            className="text-right hover:text-[#16958E] transition-colors cursor-pointer group"
                          >
                            <span className="font-mono text-[#16958E]">{c.code}</span>{' '}
                            <span>{c.nameAr}</span>
                            <ChevronLeft className="w-3 h-3 inline mr-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.criterion} className="border-b border-slate-200 align-top">
                        <td className="py-3 px-3 text-xs font-bold text-[#071A3D] bg-slate-50">
                          {row.criterion}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed">{row.academic}</td>
                        <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed">{row.editorial}</td>
                        <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed">{row.app}</td>
                        <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed">{row.institutional}</td>
                        <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed bg-[#16958E]/5 font-semibold">
                          {row.modular}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <p className="text-xs font-extrabold text-[#16958E]">التوصية الهندسية والتصميمية</p>
                  <p className="text-sm font-bold text-[#071A3D]">
                    نوصي باعتماد الاتجاه (E — المعياري الحديث) كهيكل عام للمنصة مع استلهام تنظيم الجداول والقائمة الجانبية من (A — البوابة الأكاديمية) في الصفحات الداخلية، وشريط التنقل السفلي من (C) على الهاتف.
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    هذا المزيج يتجاوز تكدّس البطاقات المتماثلة، يحافظ على هوية كلية الطب الرسمية، ويقدّم أفضل تجربة متوازنة بين سطح المكتب والهاتف مع أعلى قابلية لإضافة خدمات جديدة مستقبلاً.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveConcept('modular');
                    setShowCompare(false);
                  }}
                  className="px-4 py-2.5 bg-[#071A3D] hover:bg-[#16958E] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex-shrink-0"
                >
                  معاينة الاتجاه E الآن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
