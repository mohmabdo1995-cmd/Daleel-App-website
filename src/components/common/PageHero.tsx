import React from 'react';
import { ArrowRight } from 'lucide-react';

export type PageHeroTone = 'mint' | 'aqua' | 'lavender' | 'sky' | 'peach' | 'coral' | 'cream';

interface PageHeroProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  illustration: string;
  illustrationAlt: string;
  tone?: PageHeroTone;
  onBack?: () => void;
  backLabel?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const TONE_STYLES: Record<PageHeroTone, { bg: string; border: string; eyebrow: string; backBg: string; backText: string }> = {
  mint: {
    bg: 'bg-[#DBF2EE]',
    border: 'border-[#BFE5DF]',
    eyebrow: 'text-[#0E6D68]',
    backBg: 'bg-white/80 hover:bg-white',
    backText: 'text-[#071A3D]',
  },
  aqua: {
    bg: 'bg-[#DFF3F3]',
    border: 'border-[#BCE4E4]',
    eyebrow: 'text-[#0E6D68]',
    backBg: 'bg-white/80 hover:bg-white',
    backText: 'text-[#071A3D]',
  },
  lavender: {
    bg: 'bg-[#EBE7FC]',
    border: 'border-[#D5CDF7]',
    eyebrow: 'text-[#4D3B9E]',
    backBg: 'bg-white/80 hover:bg-white',
    backText: 'text-[#071A3D]',
  },
  sky: {
    bg: 'bg-[#E0EEFC]',
    border: 'border-[#C1DDF8]',
    eyebrow: 'text-[#15568E]',
    backBg: 'bg-white/80 hover:bg-white',
    backText: 'text-[#071A3D]',
  },
  peach: {
    bg: 'bg-[#FDE9E4]',
    border: 'border-[#F8CEC4]',
    eyebrow: 'text-[#A84332]',
    backBg: 'bg-white/80 hover:bg-white',
    backText: 'text-[#071A3D]',
  },
  coral: {
    bg: 'bg-[#FDE6E9]',
    border: 'border-[#F8C8CE]',
    eyebrow: 'text-[#A33648]',
    backBg: 'bg-white/80 hover:bg-white',
    backText: 'text-[#071A3D]',
  },
  cream: {
    bg: 'bg-[#FAF2DE]',
    border: 'border-[#EDE0BA]',
    eyebrow: 'text-[#876214]',
    backBg: 'bg-white/80 hover:bg-white',
    backText: 'text-[#071A3D]',
  },
};

export const PageHero: React.FC<PageHeroProps> = ({
  title,
  subtitle,
  eyebrow,
  illustration,
  illustrationAlt,
  tone = 'mint',
  onBack,
  backLabel = 'الرجوع للرئيسية',
  actions,
  children,
}) => {
  const s = TONE_STYLES[tone];

  return (
    <section
      className={`relative overflow-hidden rounded-3xl ${s.bg} border ${s.border} p-5 sm:p-7 lg:p-8 mb-6 sm:mb-8`}
    >
      <div className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-5 md:gap-8">
        {/* Text Content */}
        <div className="flex-1 min-w-0 space-y-3 text-right z-10">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl ${s.backBg} ${s.backText} text-xs font-bold transition-colors cursor-pointer shadow-xs`}
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{backLabel}</span>
            </button>
          )}

          {eyebrow && (
            <p className={`text-xs font-extrabold ${s.eyebrow} tracking-wide`}>
              {eyebrow}
            </p>
          )}

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#071A3D] leading-[1.2] tracking-tight break-words">
            {title}
          </h1>

          <p className="text-xs sm:text-sm text-[#314455] leading-relaxed max-w-xl">
            {subtitle}
          </p>

          {actions && <div className="flex flex-wrap items-center gap-2.5 pt-1">{actions}</div>}
          {children && <div className="pt-2">{children}</div>}
        </div>

        {/* 3D Illustration */}
        <div className="w-full md:w-56 lg:w-64 h-40 sm:h-44 md:h-48 flex-shrink-0 flex items-center justify-center">
          <img
            src={illustration}
            alt={illustrationAlt}
            loading="eager"
            className="w-full h-full object-contain select-none"
          />
        </div>
      </div>
    </section>
  );
};
