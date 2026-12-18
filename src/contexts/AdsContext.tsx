import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AdBannerItem, AdPageKey, AdSettingsData, AdSlotId } from '../types';
import {
  AdService,
  DEFAULT_AD_SETTINGS,
  DEFAULT_AD_SLOT_SIZE_PX,
  ensureAdCollectionsRegistered,
  getAdPageKeyForSlot,
  isAdPageKey,
  isAdPubliclyVisible,
  normalizeAdSlotSizePx,
  pickInitialSlotAdIndex,
  pickNextNonDuplicateAdIndex,
} from '../services/adService';

export interface AdsContextValue {
  activeAds: AdBannerItem[];
  isEnabled: boolean;
  slotSizePx: number;
  disabledPages: AdPageKey[];
  isPageEnabled: (slotOrPage: AdSlotId | AdPageKey) => boolean;
  claimSlotAdIndex: (slotId: string, slotIndex: number, totalAds: number) => number;
  setSlotAdIndex: (slotId: string, adIndex: number) => void;
  advanceSlotAdIndex: (slotId: string, currentIndex: number, totalAds: number) => number;
  releaseSlot: (slotId: string) => void;
  preloadImageUrl: (url: string) => void;
  recordImpression: (adId: string) => void;
  recordClick: (adId: string) => void;
}

const NOOP_CONTEXT: AdsContextValue = {
  activeAds: [],
  isEnabled: false,
  slotSizePx: DEFAULT_AD_SLOT_SIZE_PX,
  disabledPages: [],
  isPageEnabled: () => false,
  claimSlotAdIndex: () => 0,
  setSlotAdIndex: () => {},
  advanceSlotAdIndex: () => 0,
  releaseSlot: () => {},
  preloadImageUrl: () => {},
  recordImpression: () => {},
  recordClick: () => {},
};

export const AdsContext = createContext<AdsContextValue>(NOOP_CONTEXT);

export const AdsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AdSettingsData>(DEFAULT_AD_SETTINGS);
  const [rawAds, setRawAds] = useState<AdBannerItem[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const slotClaimsRef = useRef<Map<string, number>>(new Map());
  const preloadedUrlsRef = useRef<Set<string>>(new Set());

  // Subscribe once per mounted session; DataSyncService deduplicates reads via SmartCache + manifest
  useEffect(() => {
    ensureAdCollectionsRegistered();
    const unsubSettings = AdService.subscribeAdSettings((next) => {
      setSettings(next);
    });
    const unsubAds = AdService.subscribeActiveAds((items) => {
      setRawAds(items);
      setNowMs(Date.now());
    });
    return () => {
      unsubSettings();
      unsubAds();
    };
  }, []);

  // Re-evaluate start/end schedule windows once per minute while visible (only if any ad is scheduled)
  const hasScheduledAds = useMemo(
    () => rawAds.some((ad) => Boolean(ad.startDate?.trim() || ad.endDate?.trim())),
    [rawAds]
  );

  useEffect(() => {
    if (!hasScheduledAds || typeof document === 'undefined') return;
    let timer: number | null = null;

    const start = () => {
      if (timer !== null) return;
      timer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          setNowMs(Date.now());
        }
      }, 60_000);
    };

    const stop = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
        start();
      } else {
        stop();
      }
    };

    if (document.visibilityState === 'visible') {
      start();
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hasScheduledAds]);

  const activeAds = useMemo(() => {
    if (!settings.enabled) return [];
    return rawAds.filter((ad) => isAdPubliclyVisible(ad, nowMs));
  }, [settings.enabled, rawAds, nowMs]);

  // Clear stale slot claims when the active pool identity changes without wiping child claims
  // recorded before the parent effect runs (child useEffects execute before parent useEffects).
  const activePoolSignature = useMemo(
    () => activeAds.map((a) => a.id).join('|'),
    [activeAds]
  );
  const claimsPoolSigRef = useRef<string>(activePoolSignature);

  const syncClaimsPool = useCallback(() => {
    if (claimsPoolSigRef.current !== activePoolSignature) {
      slotClaimsRef.current.clear();
      claimsPoolSigRef.current = activePoolSignature;
    }
  }, [activePoolSignature]);

  const getOtherClaimed = useCallback((excludeSlotId: string): number[] => {
    const out: number[] = [];
    slotClaimsRef.current.forEach((idx, id) => {
      if (id !== excludeSlotId) out.push(idx);
    });
    return out;
  }, []);

  const claimSlotAdIndex = useCallback(
    (slotId: string, slotIndex: number, totalAds: number): number => {
      syncClaimsPool();
      const existing = slotClaimsRef.current.get(slotId);
      if (typeof existing === 'number' && existing >= 0 && existing < totalAds) {
        return existing;
      }
      const chosen = pickInitialSlotAdIndex(slotIndex, totalAds, getOtherClaimed(slotId));
      slotClaimsRef.current.set(slotId, chosen);
      return chosen;
    },
    [syncClaimsPool, getOtherClaimed]
  );

  const setSlotAdIndex = useCallback(
    (slotId: string, adIndex: number) => {
      syncClaimsPool();
      slotClaimsRef.current.set(slotId, adIndex);
    },
    [syncClaimsPool]
  );

  const advanceSlotAdIndex = useCallback(
    (slotId: string, currentIndex: number, totalAds: number): number => {
      syncClaimsPool();
      const next = pickNextNonDuplicateAdIndex(currentIndex, totalAds, getOtherClaimed(slotId));
      slotClaimsRef.current.set(slotId, next);
      return next;
    },
    [syncClaimsPool, getOtherClaimed]
  );

  const releaseSlot = useCallback(
    (slotId: string) => {
      if (claimsPoolSigRef.current === activePoolSignature) {
        slotClaimsRef.current.delete(slotId);
      }
    },
    [activePoolSignature]
  );

  const preloadImageUrl = useCallback((url: string) => {
    const trimmed = (url || '').trim();
    if (!trimmed || typeof window === 'undefined') return;
    if (trimmed.startsWith('data:')) return; // Already inlined
    if (preloadedUrlsRef.current.has(trimmed)) return;
    preloadedUrlsRef.current.add(trimmed);
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = trimmed;
  }, []);

  const recordImpression = useCallback((adId: string) => {
    void AdService.recordAdImpression(adId);
  }, []);

  const recordClick = useCallback((adId: string) => {
    void AdService.recordAdClick(adId);
  }, []);

  const slotSizePx = normalizeAdSlotSizePx(settings.slotSizePx);
  const disabledPages = settings.disabledPages;
  const disabledPagesSet = useMemo(() => new Set<AdPageKey>(disabledPages), [disabledPages]);

  const isPageEnabled = useCallback(
    (slotOrPage: AdSlotId | AdPageKey): boolean => {
      const pageKey = isAdPageKey(slotOrPage) ? slotOrPage : getAdPageKeyForSlot(slotOrPage);
      return !disabledPagesSet.has(pageKey);
    },
    [disabledPagesSet]
  );

  const value = useMemo<AdsContextValue>(
    () => ({
      activeAds,
      isEnabled: settings.enabled,
      slotSizePx,
      disabledPages,
      isPageEnabled,
      claimSlotAdIndex,
      setSlotAdIndex,
      advanceSlotAdIndex,
      releaseSlot,
      preloadImageUrl,
      recordImpression,
      recordClick,
    }),
    [
      activeAds,
      settings.enabled,
      slotSizePx,
      disabledPages,
      isPageEnabled,
      claimSlotAdIndex,
      setSlotAdIndex,
      advanceSlotAdIndex,
      releaseSlot,
      preloadImageUrl,
      recordImpression,
      recordClick,
    ]
  );

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
};

export function useAds(): AdsContextValue {
  return useContext(AdsContext);
}
