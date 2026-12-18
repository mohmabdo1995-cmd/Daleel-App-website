import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, ImageOff } from 'lucide-react';
import { AdSlotId } from '../../types';
import { useAds } from '../../contexts/AdsContext';
import {
  hasValidAdCta,
  MIN_AD_DURATION_SECONDS,
  normalizeAdSlotSizePx,
} from '../../services/adValidation';

export interface AdSlotProps {
  slotId: AdSlotId;
  /** Zero-based priority index on the current page (0 = top of page, 1 = mid_1, 2 = mid_2). */
  slotIndex: number;
  /** Use 'high' for the above-the-fold top-of-page slot, 'normal' for mid-page slots. */
  priority?: 'high' | 'normal';
  /** Optional outer layout classes (e.g. col-span-full or top spacing). Never emitted when hidden. */
  className?: string;
}

const IMPRESSION_DWELL_MS = 1000;

export const AdSlot: React.FC<AdSlotProps> = ({
  slotId,
  slotIndex,
  priority = 'normal',
  className = '',
}) => {
  const {
    activeAds,
    isEnabled,
    slotSizePx,
    isPageEnabled,
    claimSlotAdIndex,
    setSlotAdIndex,
    advanceSlotAdIndex,
    releaseSlot,
    preloadImageUrl,
    recordImpression,
    recordClick,
  } = useAds();

  const total = activeAds.length;
  const pageEnabled = isPageEnabled(slotId);
  const shouldRender = isEnabled && pageEnabled && total > 0 && slotIndex < total;
  const resolvedSizePx = normalizeAdSlotSizePx(slotSizePx);
  const isCompact = resolvedSizePx < 240;
  const deterministicInitial = total > 0 ? slotIndex % total : 0;

  const [currentIndex, setCurrentIndex] = useState<number>(deterministicInitial);
  const [isInView, setIsInView] = useState<boolean>(priority === 'high');
  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, string>>({});
  const [progressCycle, setProgressCycle] = useState<number>(0);
  const [progressStartRatio, setProgressStartRatio] = useState<number>(0);

  const containerRef = useRef<HTMLElement | null>(null);
  const elapsedMsRef = useRef<number>(0);
  const startedAtMsRef = useRef<number | null>(null);

  const poolSignature = activeAds.map((a) => a.id).join('|');
  const safeIndex = total > 0 ? ((currentIndex % total) + total) % total : 0;
  const currentAd = shouldRender ? activeAds[safeIndex] : null;
  const durationSeconds = currentAd
    ? Math.max(MIN_AD_DURATION_SECONDS, Math.round(currentAd.durationSeconds || 6))
    : 6;
  const durationMs = durationSeconds * 1000;
  const isPaused = !shouldRender || total <= 1 || !isInView || !isTabVisible || isHovered || isFocusedWithin;

  // Claim a staggered non-duplicate index when mounted or when the active pool changes
  useEffect(() => {
    if (!shouldRender) {
      releaseSlot(slotId);
      return;
    }
    const claimed = claimSlotAdIndex(slotId, slotIndex, total);
    setCurrentIndex(claimed);
    elapsedMsRef.current = 0;
    startedAtMsRef.current = null;
    setProgressStartRatio(0);
    setProgressCycle((c) => c + 1);

    return () => {
      releaseSlot(slotId);
    };
  }, [shouldRender, slotId, slotIndex, total, poolSignature, claimSlotAdIndex, releaseSlot]);

  // Respect prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  // Track tab visibility
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Track viewport visibility via IntersectionObserver
  useEffect(() => {
    if (!shouldRender) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.2);
        }
      },
      { threshold: [0, 0.2, 0.5] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldRender, slotId]);

  // Preload next ad image ahead of rotation
  useEffect(() => {
    if (!shouldRender || total <= 1) return;
    if (!isInView && priority !== 'high') return;
    const nextAd = activeAds[(safeIndex + 1) % total];
    if (nextAd?.imageUrl) {
      preloadImageUrl(nextAd.imageUrl);
    }
  }, [shouldRender, total, isInView, priority, activeAds, safeIndex, preloadImageUrl]);

  // Pause-aware rotation timer with accurate remaining-time tracking
  useEffect(() => {
    if (!shouldRender || total <= 1 || !currentAd) return;

    if (isPaused) {
      if (startedAtMsRef.current !== null) {
        elapsedMsRef.current = Math.min(
          durationMs,
          elapsedMsRef.current + (Date.now() - startedAtMsRef.current)
        );
        startedAtMsRef.current = null;
        setProgressStartRatio(durationMs > 0 ? elapsedMsRef.current / durationMs : 0);
      }
      return;
    }

    const remainingMs = Math.max(50, durationMs - elapsedMsRef.current);
    const ratio = durationMs > 0 ? Math.min(1, elapsedMsRef.current / durationMs) : 0;
    setProgressStartRatio(ratio);
    setProgressCycle((c) => c + 1);
    startedAtMsRef.current = Date.now();

    const timer = window.setTimeout(() => {
      elapsedMsRef.current = 0;
      startedAtMsRef.current = null;
      const nextIdx = advanceSlotAdIndex(slotId, safeIndex, total);
      setCurrentIndex(nextIdx);
      setProgressStartRatio(0);
      setProgressCycle((c) => c + 1);
    }, remainingMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [shouldRender, total, currentAd?.id, durationMs, isPaused, slotId, safeIndex, advanceSlotAdIndex]);

  // Record session-deduplicated impression only after the ad is visible for >= 1s
  useEffect(() => {
    if (!shouldRender || !currentAd || !isInView || !isTabVisible) return;
    const adId = currentAd.id;
    const timer = window.setTimeout(() => {
      recordImpression(adId);
    }, IMPRESSION_DWELL_MS);
    return () => window.clearTimeout(timer);
  }, [shouldRender, currentAd?.id, isInView, isTabVisible, recordImpression]);

  if (!shouldRender || !currentAd) {
    return null;
  }

  const showCta = hasValidAdCta(currentAd);
  const isImageBroken = failedImages[currentAd.id] === currentAd.imageUrl;
  const remainingSeconds = Math.max(0.05, (durationMs - elapsedMsRef.current) / 1000);

  const handleSelectDot = (targetIdx: number) => {
    if (targetIdx === safeIndex || targetIdx < 0 || targetIdx >= total) return;
    elapsedMsRef.current = 0;
    startedAtMsRef.current = null;
    setSlotAdIndex(slotId, targetIdx);
    setCurrentIndex(targetIdx);
    setProgressStartRatio(0);
    setProgressCycle((c) => c + 1);
  };

  return (
    <aside
      ref={containerRef}
      dir="rtl"
      aria-label="مساحة إعلانية"
      aria-roledescription={total > 1 ? 'carousel' : undefined}
      data-ad-slot={slotId}
      data-ad-index={safeIndex}
      data-ad-id={currentAd.id}
      className={`w-full min-w-0 ${className}`.trim()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocusedWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
    >
      <div
        data-ad-size={resolvedSizePx}
        style={{ maxWidth: `min(100%, ${resolvedSizePx}px)` }}
        className={`w-full mx-auto bg-white dark:bg-[#09204a] border border-[#BCEBFF]/80 dark:border-[#16958E]/35 shadow-sm ${
          isCompact ? 'rounded-2xl p-1.5 space-y-1.5' : 'rounded-3xl p-2.5 sm:p-3 space-y-2.5'
        }`}
      >
        {/* Strictly 1:1 Square Ad Media Frame */}
        <div
          className={`relative w-full aspect-square overflow-hidden bg-slate-100 dark:bg-[#071A3D] ${
            isCompact ? 'rounded-xl' : 'rounded-2xl'
          }`}
        >
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={currentAd.id}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: 'easeInOut' }}
              className="absolute inset-0 w-full h-full"
            >
              {isImageBroken ? (
                <div className="w-full h-full bg-gradient-to-br from-[#071A3D] via-[#0d2d5e] to-[#16958E] text-white flex flex-col items-center justify-center p-6 text-center gap-3">
                  <ImageOff className="w-10 h-10 text-[#BCEBFF]/80" aria-hidden="true" />
                  <p className="text-sm font-bold leading-relaxed line-clamp-3">
                    {currentAd.altText || 'إعلان'}
                  </p>
                </div>
              ) : (
                <img
                  src={currentAd.imageUrl}
                  alt={currentAd.altText || 'إعلان'}
                  width={1080}
                  height={1080}
                  loading={priority === 'high' ? 'eager' : 'lazy'}
                  fetchPriority={priority === 'high' ? 'high' : 'auto'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [currentAd.id]: currentAd.imageUrl }))
                  }
                  className="w-full h-full object-cover block select-none"
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Subtle, Clear Disclosure Label */}
          <span
            className={`absolute z-10 rounded-lg bg-[#071A3D]/80 text-white font-bold tracking-wide backdrop-blur-sm border border-white/15 pointer-events-none select-none ${
              isCompact
                ? 'top-1.5 right-1.5 px-1.5 py-0.5 text-[10px]'
                : 'top-2.5 right-2.5 px-2.5 py-0.5 text-[11px]'
            }`}
          >
            إعلان
          </span>
        </div>

        {/* Rotation Progress Bar & Indicator Dots (shown only when > 1 active ad) */}
        {total > 1 && (
          <div className="space-y-1.5 px-0.5">
            <div
              aria-hidden="true"
              className="w-full h-1 rounded-full bg-[#BCEBFF]/50 dark:bg-white/10 overflow-hidden"
            >
              <motion.div
                key={`${currentAd.id}-${progressCycle}`}
                initial={{ scaleX: progressStartRatio }}
                animate={{ scaleX: isPaused || prefersReducedMotion ? progressStartRatio : 1 }}
                transition={
                  isPaused || prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: remainingSeconds, ease: 'linear' }
                }
                className="w-full h-full bg-[#16958E] origin-right rounded-full"
              />
            </div>

            <div
              className="flex flex-wrap items-center justify-center gap-1"
              role="group"
              aria-label="التنقل بين الإعلانات"
            >
              {activeAds.map((ad, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={ad.id}
                    type="button"
                    onClick={() => handleSelectDot(idx)}
                    aria-label={`عرض الإعلان ${idx + 1} من ${total}`}
                    aria-current={isActive ? 'true' : undefined}
                    className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16958E]"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-200 ${
                        isActive
                          ? 'w-5 bg-[#16958E] dark:bg-[#BCEBFF]'
                          : 'w-1.5 bg-slate-300 dark:bg-white/25 hover:bg-[#16958E]/60'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Full-Width Optional CTA Button Directly Below the Image */}
        {showCta && (
          <a
            href={currentAd.buttonUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => recordClick(currentAd.id)}
            className={`w-full bg-[#071A3D] hover:bg-[#16958E] dark:bg-[#16958E] dark:hover:bg-[#127d77] text-white font-bold flex items-center justify-center transition-colors duration-200 shadow-sm active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16958E] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#09204a] ${
              isCompact
                ? 'min-h-[38px] px-2.5 py-2 rounded-xl text-xs gap-1.5'
                : 'min-h-[44px] px-4 py-3 rounded-2xl text-sm gap-2'
            }`}
          >
            <span className="truncate">{currentAd.buttonText}</span>
            <ExternalLink
              className={`${isCompact ? 'w-3.5 h-3.5' : 'w-4 h-4'} flex-shrink-0 text-[#BCEBFF]`}
              aria-hidden="true"
            />
          </a>
        )}
      </div>
    </aside>
  );
};
