import React from 'react';
import {
  ArrowLeft,
  Download,
  Send,
  BookOpen,
  Calendar,
  Bell,
  Users,
} from 'lucide-react';
import { ActivePage } from '../types';
import { SiteConfig, DEFAULT_SITE_CONFIG } from '../services/firebase';
import { isPageVisible } from '../config/visibilityRegistry';
import { APP_ILLUSTRATIONS } from '../assets/illustrations';

interface LandingHeroProps {
  onEnter: () => void;
  onOpenInnova?: () => void;
  onNavigate?: (page: ActivePage) => void;
  siteConfig?: SiteConfig;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onEnter,
  onOpenInnova,
  onNavigate,
  siteConfig = DEFAULT_SITE_CONFIG,
}) => {
  const vis = siteConfig.sectionVisibility || DEFAULT_SITE_CONFIG.sectionVisibility;

  if (vis.heroSection === false) {
    return null;
  }

  const handleInstallPwa = () => {
    window.dispatchEvent(new CustomEvent('trigger-pwa-install'));
  };

  const navigateOrEnter = (page: ActivePage) => {
    if (onNavigate) onNavigate(page);
    else onEnter();
  };

  const originalFourOptions = [
    {
      id: 'telegram',
      label: siteConfig.telegramBotName || 'بوت التلجرام',
      sub: 'الدعم والمصادر السريعة',
      icon: Send,
      href: siteConfig.telegramBotLink || 'http://t.me/Daleelak_AlJamaei_bot',
      iconBg: 'bg-[#E0EEFC]',
      iconColor: 'text-[#15568E]',
      visible: vis.telegramCard !== false,
    },
    {
      id: 'academic',
      label: 'المعلومات الأكاديمية',
      sub: 'الكلية والمقررات',
      icon: BookOpen,
      onClick: () => navigateOrEnter('college'),
      iconBg: 'bg-[#DBF2EE]',
      iconColor: 'text-[#0E6D68]',
      visible: isPageVisible('college', vis),
    },
    {
      id: 'schedule',
      label: 'جدول المحاضرات',
      sub: 'التنظيم والتذكير',
      icon: Calendar,
      onClick: () => navigateOrEnter('schedule'),
      iconBg: 'bg-[#EBE7FC]',
      iconColor: 'text-[#4D3B9E]',
      visible: isPageVisible('schedule', vis),
    },
    {
      id: 'notifications',
      label: 'تنبيهات فورية و PWA',
      sub: 'يعمل بدون إنترنت',
      icon: Bell,
      onClick: handleInstallPwa,
      iconBg: 'bg-[#FDE9E4]',
      iconColor: 'text-[#A84332]',
      visible: vis.pwaInstallPrompt !== false,
    },
  ].filter((opt) => opt.visible);

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full bg-[#CFE3D8] flex flex-col lg:items-center lg:justify-center lg:p-6 xl:p-10"
    >
      {/* Unified Framed Splash Shell: Portrait stacked (Ref 1), Landscape & Desktop split */}
      <div className="w-full max-w-[1160px] flex-1 lg:flex-none flex flex-col lg:flex-row lg:rounded-[2.25rem] lg:overflow-hidden lg:shadow-[0_24px_70px_rgba(7,26,61,0.14)] bg-[#CFE3D8] lg:bg-white">
        {/* TOP / SIDE: Large 3D Books + INNOVA Robot Illustration (Reference Image 1) */}
        <section className="relative w-full lg:w-[49%] bg-[#CFE3D8] flex flex-col items-center justify-end overflow-hidden flex-shrink-0">
          {/* Subtle top branding on desktop showcase */}
          <div className="hidden lg:flex items-center justify-between w-full px-8 pt-7 absolute top-0 inset-x-0 z-10">
            <span className="text-xs font-extrabold text-[#1E473D]/80 tracking-wide">
              كلية الطب · جامعة وادي النيل
            </span>
            <span className="text-xs font-mono font-bold text-[#1E473D]/70">2026</span>
          </div>

          <div className="w-full h-[38vh] min-h-[260px] max-h-[420px] sm:h-[42vh] lg:h-[640px] lg:max-h-[78vh] flex items-end justify-center px-4 pt-6 lg:px-8 lg:pt-14">
            <img
              src={APP_ILLUSTRATIONS.splashBooksInnova}
              alt="كتب أكاديمية طبية مع روبوت جمعية إنوفا INNOVA"
              className="w-full h-full object-contain object-bottom select-none"
            />
          </div>
        </section>

        {/* BOTTOM / OTHER SIDE: White Rounded Action Panel */}
        <section className="relative z-10 -mt-7 lg:mt-0 flex-1 bg-white rounded-t-[2rem] lg:rounded-none px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-8 lg:px-10 lg:py-9 flex flex-col justify-between gap-6 shadow-[0_-10px_30px_rgba(7,26,61,0.06)] lg:shadow-none">
          {/* Branding Lockup */}
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white border border-[#E3EDF0] shadow-sm p-1.5 flex items-center justify-center overflow-hidden">
              <img
                src="/assets/aistudio/______________42663aaf.svg"
                alt={siteConfig.siteTitle || 'دليلك الجامعي'}
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#071A3D] tracking-tight leading-tight">
                {siteConfig.siteTitle || 'دليلك الجامعي'}
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#16958E] mt-1">
                {siteConfig.siteSubtitle || 'جامعتك في جيبك'}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-[#5C6F7E] leading-relaxed max-w-md">
              {siteConfig.heroSubtitle ||
                'منصة أكاديمية شاملة تساعد طلاب الطب على تنظيم المحاضرات، متابعة المقررات، ومراجعة بنك الأسئلة بأسلوب عصري ومنظم.'}
            </p>
          </div>

          {/* 3 Primary Actions */}
          {vis.heroButtons !== false && (
            <div className="space-y-3 w-full max-w-md mx-auto">
              {/* 1. Main Primary Action */}
              <button
                type="button"
                onClick={onEnter}
                className="w-full h-13 px-6 rounded-2xl bg-[#16958E] hover:bg-[#117973] text-white text-sm sm:text-base font-extrabold flex items-center justify-center gap-2.5 shadow-md shadow-[#16958E]/20 transition-all active:scale-[0.99] cursor-pointer"
              >
                <span>{siteConfig.heroPrimaryBtnText || 'دخول للوحة الرئيسية'}</span>
                <ArrowLeft className="w-5 h-5" />
              </button>

              {/* 2 & 3. Secondary Primary Actions */}
              {(vis.pwaInstallPrompt !== false || isPageVisible('innova', vis)) && (
                <div className={`grid gap-2.5 ${vis.pwaInstallPrompt !== false && isPageVisible('innova', vis) ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {vis.pwaInstallPrompt !== false && (
                    <button
                      type="button"
                      onClick={handleInstallPwa}
                      className="h-11 px-3 rounded-2xl bg-[#071A3D] hover:bg-[#0e2a5c] text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#BCEBFF] flex-shrink-0" />
                      <span className="truncate">تثبيت التطبيق</span>
                    </button>
                  )}

                  {isPageVisible('innova', vis) && (
                    <button
                      type="button"
                      onClick={() => (onOpenInnova ? onOpenInnova() : navigateOrEnter('innova'))}
                      className="h-11 px-3 rounded-2xl bg-[#F0F7F7] hover:bg-[#DBF2EE] text-[#071A3D] border border-[#CDE6E4] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
                    >
                      <img
                        src="/assets/innova-logo.svg"
                        alt=""
                        aria-hidden="true"
                        className="w-5 h-5 object-contain flex-shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <span className="truncate">جمعية إنوفا</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4 Preserved Original Splash Screen Options */}
          {originalFourOptions.length > 0 && (
          <div className="w-full max-w-md mx-auto pt-4 border-t border-[#EEF4F6]">
            <p className="text-[11px] font-bold text-slate-400 text-center mb-3">
              خيارات سريعة من المنصة
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {originalFourOptions.map((opt) => {
                const Icon = opt.icon;
                const inner = (
                  <>
                    <div
                      className={`w-9 h-9 rounded-xl ${opt.iconBg} ${opt.iconColor} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className={`w-4 h-4 ${opt.id === 'telegram' ? 'rotate-180' : ''}`} />
                    </div>
                    <div className="min-w-0 text-right">
                      <span className="block text-[11px] font-extrabold text-[#071A3D] leading-tight truncate">
                        {opt.label}
                      </span>
                      <span className="block text-[10px] text-slate-500 truncate mt-0.5">
                        {opt.sub}
                      </span>
                    </div>
                  </>
                );

                if (opt.href) {
                  if (vis.telegramCard === false) return null;
                  return (
                    <a
                      key={opt.id}
                      href={opt.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#F6FAFB] hover:bg-[#EAF7F7] border border-[#E3EDF0] hover:border-[#16958E]/40 transition-colors"
                    >
                      {inner}
                    </a>
                  );
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={opt.onClick}
                    className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#F6FAFB] hover:bg-[#EAF7F7] border border-[#E3EDF0] hover:border-[#16958E]/40 transition-colors cursor-pointer"
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          </div>
          )}

          {/* Quiet Footer Note */}
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-400 lg:hidden">
            <Users className="w-3 h-3 text-[#16958E]" />
            <span>دليلك الجامعي · جامعة وادي النيل</span>
          </div>
        </section>
      </div>
    </div>
  );
};
