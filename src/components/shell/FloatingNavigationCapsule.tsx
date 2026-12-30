import React from 'react';
import { createPortal } from 'react-dom';
import { getNavIconComponent } from '../../config/navigationCatalog';

export interface ResolvedCapsuleNavItem {
  position: number;
  destinationId: string;
  label: string;
  iconId: string;
  active: boolean;
  badge?: number;
  onClick: () => void;
}

interface FloatingNavigationCapsuleProps {
  items: ResolvedCapsuleNavItem[];
}

/**
 * Floating mobile portrait bottom navigation capsule (position: fixed).
 * Mounted directly into document.body via React Portal so no ancestor
 * transform, filter, backdrop-filter, or overflow container can break
 * fixed viewport positioning across any page or scroll position.
 */
export const FloatingNavigationCapsule: React.FC<FloatingNavigationCapsuleProps> = ({ items }) => {
  if (!items || items.length === 0) return null;

  const gridColsClass =
    items.length === 1
      ? 'grid-cols-1'
      : items.length === 2
      ? 'grid-cols-2'
      : items.length === 3
      ? 'grid-cols-3'
      : items.length === 4
      ? 'grid-cols-4'
      : 'grid-cols-5';

  const capsuleContent = (
    <div
      dir="rtl"
      className="app-bottomnav-portrait fixed inset-x-0 z-[45] pointer-events-none justify-center px-3"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <nav
        aria-label="شريط التنقل السفلي العائم"
        className={`pointer-events-auto w-full max-w-[440px] bg-white/95 backdrop-blur-md border border-[#E1ECEF] rounded-[2rem] shadow-[0_10px_32px_rgba(7,26,61,0.13),0_2px_8px_rgba(22,149,142,0.06)] grid ${gridColsClass} items-center gap-0.5 px-1.5 py-1.5`}
      >
        {items.map((item) => {
          const Icon = getNavIconComponent(item.iconId);
          return (
            <button
              key={`capsule-pos-${item.position}`}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-[1.45rem] transition-all duration-200 cursor-pointer min-h-[48px] min-w-0 select-none active:scale-95 ${
                item.active
                  ? 'bg-[#EAF7F7] text-[#16958E]'
                  : 'text-[#64748B] hover:text-[#071A3D] hover:bg-[#F4F8FA]'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className={`w-5 h-5 transition-transform duration-200 ${item.active ? 'scale-105' : ''}`} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -left-2 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold font-mono flex items-center justify-center shadow-xs">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </span>
              <span
                className={`text-[10px] leading-tight truncate max-w-full ${
                  item.active ? 'font-extrabold text-[#0E6D68]' : 'font-semibold'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(capsuleContent, document.body);
};
