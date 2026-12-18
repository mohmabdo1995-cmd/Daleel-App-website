import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  ImageIcon,
  Loader2,
  MapPin,
  Maximize2,
  Megaphone,
  Minus,
  MousePointerClick,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AdBannerItem,
  AdPageKey,
  AdScheduleStatus,
  AdSettingsData,
  AdStatsItem,
} from '../../types';
import {
  AD_PAGE_DIRECTORY,
  AD_PAGE_KEYS,
  AD_SLOT_DIRECTORY,
  AD_SLOT_SIZE_PRESETS,
  AdService,
  DEFAULT_AD_DURATION_SECONDS,
  DEFAULT_AD_SETTINGS,
  DEFAULT_AD_SLOT_SIZE_PX,
  formatIsoToDateTimeLocal,
  getAdScheduleStatus,
  hasValidAdCta,
  MAX_AD_ALT_LENGTH,
  MAX_AD_BUTTON_TEXT_LENGTH,
  MAX_AD_DURATION_SECONDS,
  MAX_AD_SLOT_SIZE_PX,
  MIN_AD_DURATION_SECONDS,
  MIN_AD_SLOT_SIZE_PX,
  normalizeAdDateForStorage,
  normalizeAdSlotSizePx,
  validateAdSlotSizePx,
} from '../../services/adService';
import {
  formatBytesLabel,
  processSquareAdImageFile,
} from '../../services/imageProcessor';
import { mapFirestoreErrorToArabic } from '../../services/firebase';
import { Modal } from '../common/Modal';

interface AdSlotsManagerProps {
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
  onCountChange?: (count: number) => void;
}

const STATUS_META: Record<
  AdScheduleStatus,
  { label: string; className: string; dotClassName: string }
> = {
  active: {
    label: 'نشط',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClassName: 'bg-emerald-500',
  },
  paused: {
    label: 'متوقف',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClassName: 'bg-slate-400',
  },
  scheduled: {
    label: 'مجدول',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClassName: 'bg-amber-500',
  },
  expired: {
    label: 'منتهي',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClassName: 'bg-rose-500',
  },
};

function formatArabicDateTime(iso?: string): string {
  const trimmed = (iso || '').trim();
  if (!trimmed) return '';
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return trimmed;
  return parsed.toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AdSlotsManager: React.FC<AdSlotsManagerProps> = ({
  onNotify,
  onCountChange,
}) => {
  const [isVerifiedAdmin, setIsVerifiedAdmin] = useState<boolean | null>(null);
  const [isVerifyingGoogle, setIsVerifyingGoogle] = useState(false);

  const [settings, setSettings] = useState<AdSettingsData>(DEFAULT_AD_SETTINGS);
  const [ads, setAds] = useState<AdBannerItem[]>([]);
  const [statsMap, setStatsMap] = useState<Record<string, AdStatsItem>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTogglingGlobal, setIsTogglingGlobal] = useState<boolean>(false);
  const [draftSizeInput, setDraftSizeInput] = useState<string>(String(DEFAULT_AD_SLOT_SIZE_PX));
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [isSavingSize, setIsSavingSize] = useState<boolean>(false);
  const [togglingPageKey, setTogglingPageKey] = useState<
    AdPageKey | 'all_on' | 'all_off' | null
  >(null);
  const [togglingAdId, setTogglingAdId] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingAdId, setDeletingAdId] = useState<string | null>(null);
  const [draggedAdId, setDraggedAdId] = useState<string | null>(null);
  const [dragOverAdId, setDragOverAdId] = useState<string | null>(null);
  const [brokenThumbIds, setBrokenThumbIds] = useState<Record<string, string>>({});
  const [showSlotMap, setShowSlotMap] = useState<boolean>(true);

  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Add/Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingAd, setEditingAd] = useState<AdBannerItem | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageMetaNote, setImageMetaNote] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState<boolean>(false);
  const [altText, setAltText] = useState<string>('');
  const [durationSeconds, setDurationSeconds] = useState<string>(
    String(DEFAULT_AD_DURATION_SECONDS)
  );
  const [buttonText, setButtonText] = useState<string>('');
  const [buttonUrl, setButtonUrl] = useState<string>('');
  const [startDateLocal, setStartDateLocal] = useState<string>('');
  const [endDateLocal, setEndDateLocal] = useState<string>('');
  const [active, setActive] = useState<boolean>(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [previewImgError, setPreviewImgError] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const onNotifyRef = useRef(onNotify);
  const onCountChangeRef = useRef(onCountChange);
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    onNotifyRef.current = onNotify;
  }, [onNotify]);

  useEffect(() => {
    onCountChangeRef.current = onCountChange;
  }, [onCountChange]);

  useEffect(() => {
    if (hasLoadedOnceRef.current) {
      onCountChangeRef.current?.(ads.length);
    }
  }, [ads.length]);

  const reportSuccess = useCallback((message: string) => {
    setBanner({ type: 'success', message });
    onNotifyRef.current?.(message, 'success');
  }, []);

  const reportError = useCallback((message: string) => {
    setBanner({ type: 'error', message });
    onNotifyRef.current?.(message, 'error');
  }, []);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const verified = await AdService.isVerifiedAdminSession();
      setIsVerifiedAdmin(verified);
      const result = await AdService.fetchAdminAdsWithStats();
      hasLoadedOnceRef.current = true;
      setAds(result.ads);
      setStatsMap(result.statsMap);
      setSettings(result.settings);
      setDraftSizeInput(String(normalizeAdSlotSizePx(result.settings.slotSizePx)));
      setSizeError(null);
      onCountChangeRef.current?.(result.ads.length);
    } catch (err) {
      reportError(
        mapFirestoreErrorToArabic(err, 'تعذر تحميل بيانات النوافذ الإعلانية حالياً.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [reportError]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const formatActionError = (err: unknown, fallback: string): string => {
    if (err instanceof Error && err.message && !err.message.trim().startsWith('{')) {
      return err.message;
    }
    return mapFirestoreErrorToArabic(err, fallback);
  };

  const handleVerifyGoogle = async () => {
    setIsVerifyingGoogle(true);
    setBanner(null);
    try {
      const res = await AdService.signInAdminWithGoogle();
      if (res.authorized) {
        reportSuccess('تم توثيق جلسة المشرف بنجاح.');
        await loadAll();
      } else {
        reportError(res.error || 'لم يتم توثيق حساب المشرف.');
      }
    } catch (err) {
      reportError(err instanceof Error ? err.message : 'تعذر توثيق جلسة المشرف.');
    } finally {
      setIsVerifyingGoogle(false);
    }
  };

  const handleToggleGlobal = async () => {
    const nextEnabled = !settings.enabled;
    setIsTogglingGlobal(true);
    setBanner(null);
    try {
      const updated = await AdService.updateAdSettings(
        { enabled: nextEnabled },
        settings,
        {
          action: nextEnabled ? 'تفعيل النوافذ الإعلانية' : 'إيقاف النوافذ الإعلانية',
          details: nextEnabled
            ? 'تم تفعيل العرض العام للإعلانات.'
            : 'تم إيقاف عرض جميع النوافذ الإعلانية.',
        }
      );
      setSettings(updated);
      reportSuccess(
        updated.enabled
          ? 'تم تفعيل عرض النوافذ الإعلانية في الموقع.'
          : 'تم إيقاف عرض جميع النوافذ الإعلانية على مستوى الموقع.'
      );
    } catch (err) {
      reportError(
        formatActionError(err, 'تعذر تحديث حالة التفعيل العامة للإعلانات.')
      );
    } finally {
      setIsTogglingGlobal(false);
    }
  };

  const handleSaveSlotSize = async (overridePx?: number) => {
    const candidate = overridePx !== undefined ? overridePx : draftSizeInput;
    const checked = validateAdSlotSizePx(candidate);
    if (checked.valid === false) {
      setSizeError(checked.error);
      return;
    }
    setSizeError(null);
    setDraftSizeInput(String(checked.value));
    if (checked.value === settings.slotSizePx) {
      return;
    }

    setIsSavingSize(true);
    setBanner(null);
    try {
      const updated = await AdService.updateAdSettings(
        { slotSizePx: checked.value },
        settings,
        {
          action: 'تعديل حجم النافذة الإعلانية',
          details: `تم ضبط عرض مربع الإعلان إلى ${checked.value} × ${checked.value} بكسل.`,
        }
      );
      setSettings(updated);
      setDraftSizeInput(String(updated.slotSizePx));
      reportSuccess(`تم حفظ حجم النافذة الإعلانية (${updated.slotSizePx} × ${updated.slotSizePx} بكسل).`);
    } catch (err) {
      reportError(formatActionError(err, 'تعذر حفظ حجم النافذة الإعلانية.'));
    } finally {
      setIsSavingSize(false);
    }
  };

  const handleStepDraftSize = (delta: number) => {
    const currentParsed = Number(draftSizeInput);
    const base = Number.isFinite(currentParsed) ? currentParsed : settings.slotSizePx;
    const next = Math.max(MIN_AD_SLOT_SIZE_PX, Math.min(MAX_AD_SLOT_SIZE_PX, Math.round(base + delta)));
    setDraftSizeInput(String(next));
    setSizeError(null);
  };

  const handleTogglePageVisibility = async (pageKey: AdPageKey, pageLabelAr: string) => {
    if (togglingPageKey !== null || isTogglingGlobal || isLoading) return;
    const isCurrentlyDisabled = settings.disabledPages.includes(pageKey);
    const nextDisabled = isCurrentlyDisabled
      ? settings.disabledPages.filter((key) => key !== pageKey)
      : [...settings.disabledPages, pageKey];

    setTogglingPageKey(pageKey);
    setBanner(null);
    try {
      const updated = await AdService.updateAdSettings(
        { disabledPages: nextDisabled },
        settings,
        {
          action: isCurrentlyDisabled ? 'تفعيل إعلانات صفحة' : 'إيقاف إعلانات صفحة',
          details: `${isCurrentlyDisabled ? 'تشغيل' : 'إيقاف'} ظهور الإعلانات في صفحة «${pageLabelAr}».`,
        }
      );
      setSettings(updated);
      reportSuccess(
        isCurrentlyDisabled
          ? `تم تشغيل ظهور الإعلانات في صفحة «${pageLabelAr}».`
          : `تم إيقاف ظهور الإعلانات في صفحة «${pageLabelAr}».`
      );
    } catch (err) {
      reportError(
        formatActionError(err, `تعذر تحديث حالة الإعلانات في صفحة «${pageLabelAr}».`)
      );
    } finally {
      setTogglingPageKey(null);
    }
  };

  const handleSetAllPagesVisibility = async (enableAll: boolean) => {
    if (togglingPageKey !== null || isTogglingGlobal || isLoading) return;
    const nextDisabled: AdPageKey[] = enableAll ? [] : [...AD_PAGE_KEYS];
    const alreadyMatches = enableAll
      ? settings.disabledPages.length === 0
      : settings.disabledPages.length === AD_PAGE_KEYS.length;
    if (alreadyMatches) return;

    setTogglingPageKey(enableAll ? 'all_on' : 'all_off');
    setBanner(null);
    try {
      const updated = await AdService.updateAdSettings(
        { disabledPages: nextDisabled },
        settings,
        {
          action: enableAll ? 'تفعيل إعلانات جميع الصفحات' : 'إيقاف إعلانات جميع الصفحات',
          details: enableAll
            ? 'تم تشغيل ظهور الإعلانات في جميع صفحات المنصة.'
            : 'تم إيقاف ظهور الإعلانات في جميع صفحات المنصة بشكل فردي.',
        }
      );
      setSettings(updated);
      reportSuccess(
        enableAll
          ? 'تم تشغيل ظهور الإعلانات في جميع الصفحات.'
          : 'تم إيقاف ظهور الإعلانات في جميع الصفحات.'
      );
    } catch (err) {
      reportError(formatActionError(err, 'تعذر تحديث إعدادات ظهور الإعلانات للصفحات.'));
    } finally {
      setTogglingPageKey(null);
    }
  };

  const openAddModal = () => {
    setEditingAd(null);
    setImageUrl('');
    setImageMetaNote(null);
    setAltText('');
    setDurationSeconds(String(DEFAULT_AD_DURATION_SECONDS));
    setButtonText('');
    setButtonUrl('');
    setStartDateLocal('');
    setEndDateLocal('');
    setActive(true);
    setFormError(null);
    setPreviewImgError(false);
    setIsModalOpen(true);
  };

  const openEditModal = (ad: AdBannerItem) => {
    setEditingAd(ad);
    setImageUrl(ad.imageUrl);
    setImageMetaNote(null);
    setAltText(ad.altText);
    setDurationSeconds(String(ad.durationSeconds || DEFAULT_AD_DURATION_SECONDS));
    setButtonText(ad.buttonText || '');
    setButtonUrl(ad.buttonUrl || '');
    setStartDateLocal(formatIsoToDateTimeLocal(ad.startDate));
    setEndDateLocal(formatIsoToDateTimeLocal(ad.endDate));
    setActive(ad.active);
    setFormError(null);
    setPreviewImgError(false);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving || isProcessingImage) return;
    setIsModalOpen(false);
    setEditingAd(null);
    setFormError(null);
  };

  const handleImageFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setFormError(null);
    setIsProcessingImage(true);
    setImageMetaNote(null);
    try {
      const processed = await processSquareAdImageFile(file);
      setImageUrl(processed.dataUrl);
      setPreviewImgError(false);
      const formatLabel = processed.mimeType === 'image/webp' ? 'WebP' : 'JPEG';
      const approxBytes = Math.round((processed.compressedLength * 3) / 4);
      setImageMetaNote(
        `تم قص وضغط الصورة: ${processed.width}×${processed.height} بكسل · ${formatLabel} · ~${formatBytesLabel(
          approxBytes
        )}`
      );
      if (!altText.trim()) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_\-]+/g, ' ').trim();
        if (cleanName) setAltText(cleanName.slice(0, MAX_AD_ALT_LENGTH));
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'تعذر معالجة الصورة المختارة.'
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSaveAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedDuration = Number(durationSeconds);
    if (!Number.isFinite(parsedDuration)) {
      setFormError('يرجى إدخال مدة عرض رقمية صالحة بالثواني.');
      return;
    }

    const startIso = startDateLocal ? normalizeAdDateForStorage(startDateLocal) : '';
    const endIso = endDateLocal ? normalizeAdDateForStorage(endDateLocal) : '';

    setIsSaving(true);
    try {
      const saved = await AdService.saveAdBanner(
        {
          id: editingAd?.id,
          imageUrl,
          altText,
          buttonText,
          buttonUrl,
          durationSeconds: parsedDuration,
          order: editingAd ? editingAd.order : ads.length,
          active,
          startDate: startIso,
          endDate: endIso,
        },
        editingAd?.createdAt
      );

      setAds((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        const next = exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved];
        return [...next].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      });

      if (!editingAd) {
        setStatsMap((prev) => ({
          ...prev,
          [saved.id]: prev[saved.id] || {
            id: saved.id,
            views: 0,
            clicks: 0,
            updatedAt: saved.updatedAt,
          },
        }));
      }

      setIsModalOpen(false);
      setEditingAd(null);
      reportSuccess(editingAd ? 'تم حفظ تعديلات الإعلان بنجاح.' : 'تم إضافة الإعلان الجديد بنجاح.');
    } catch (err) {
      setFormError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : mapFirestoreErrorToArabic(err, 'تعذر حفظ الإعلان. يرجى المحاولة مرة أخرى.')
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleAdActive = async (ad: AdBannerItem) => {
    setTogglingAdId(ad.id);
    setBanner(null);
    try {
      const updated = await AdService.toggleAdBannerActive(ad, !ad.active);
      setAds((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      reportSuccess(updated.active ? 'تم تفعيل الإعلان.' : 'تم إيقاف الإعلان مؤقتاً.');
    } catch (err) {
      reportError(mapFirestoreErrorToArabic(err, 'تعذر تغيير حالة الإعلان.'));
    } finally {
      setTogglingAdId(null);
    }
  };

  const commitReorder = async (nextOrdered: AdBannerItem[]) => {
    const previous = ads;
    const optimistic = nextOrdered.map((item, idx) => ({ ...item, order: idx }));
    setAds(optimistic);
    setIsReordering(true);
    setBanner(null);
    try {
      const saved = await AdService.reorderAdBanners(optimistic);
      setAds(saved);
      reportSuccess('تم حفظ ترتيب الإعلانات بنجاح.');
    } catch (err) {
      setAds(previous);
      reportError(mapFirestoreErrorToArabic(err, 'تعذر حفظ الترتيب الجديد للإعلانات.'));
    } finally {
      setIsReordering(false);
    }
  };

  const handleMoveAd = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= ads.length || isReordering) return;
    const copy = [...ads];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    void commitReorder(copy);
  };

  const handleDropOnAd = (targetId: string) => {
    const sourceId = draggedAdId;
    setDraggedAdId(null);
    setDragOverAdId(null);
    if (!sourceId || sourceId === targetId || isReordering) return;
    const fromIdx = ads.findIndex((a) => a.id === sourceId);
    const toIdx = ads.findIndex((a) => a.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const copy = [...ads];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    void commitReorder(copy);
  };

  const handleDeleteAd = async (adId: string) => {
    setDeletingAdId(adId);
    setBanner(null);
    try {
      await AdService.deleteAdBanner(adId);
      setAds((prev) => prev.filter((item) => item.id !== adId));
      setStatsMap((prev) => {
        const copy = { ...prev };
        delete copy[adId];
        return copy;
      });
      setConfirmDeleteId(null);
      reportSuccess('تم حذف الإعلان بنجاح.');
    } catch (err) {
      reportError(mapFirestoreErrorToArabic(err, 'تعذر حذف الإعلان.'));
    } finally {
      setDeletingAdId(null);
    }
  };

  const summary = useMemo(() => {
    const now = Date.now();
    let liveCount = 0;
    let totalViews = 0;
    let totalClicks = 0;
    for (const ad of ads) {
      if (getAdScheduleStatus(ad, now) === 'active') liveCount++;
      const st = statsMap[ad.id];
      if (st) {
        totalViews += st.views || 0;
        totalClicks += st.clicks || 0;
      }
    }
    return { total: ads.length, liveCount, totalViews, totalClicks };
  }, [ads, statsMap]);

  const previewHasCta = hasValidAdCta({ buttonText, buttonUrl });

  const disabledPagesSet = useMemo(
    () => new Set<AdPageKey>(settings.disabledPages),
    [settings.disabledPages]
  );
  const enabledPagesCount = AD_PAGE_DIRECTORY.length - disabledPagesSet.size;
  const savedSlotSizePx = normalizeAdSlotSizePx(settings.slotSizePx);
  const draftSizeValidation = useMemo(
    () => validateAdSlotSizePx(draftSizeInput),
    [draftSizeInput]
  );
  const previewSlotSizePx = draftSizeValidation.valid
    ? draftSizeValidation.value
    : normalizeAdSlotSizePx(draftSizeInput);
  const hasUnsavedSizeChange =
    draftSizeValidation.valid && draftSizeValidation.value !== savedSlotSizePx;
  const sizePreviewSampleAd = useMemo(
    () => ads.find((a) => a.active && a.imageUrl.trim()) || ads[0] || null,
    [ads]
  );
  const isSizePreviewSampleBroken = Boolean(
    sizePreviewSampleAd && brokenThumbIds[sizePreviewSampleAd.id] === sizePreviewSampleAd.imageUrl
  );

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#071A3D] text-[#BCEBFF] flex items-center justify-center flex-shrink-0 shadow-sm">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold font-tajawal text-slate-900">
              النوافذ الإعلانية
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              إدارة الإعلانات المربعة (1:1) الموحدة عبر جميع صفحات المنصة. تشترك النوافذ في نفس
              المجموعة وتتبدل تلقائياً بدون تكرار على نفس الشاشة، وتختفي بالكامل دون فراغ عند عدم
              وجود إعلانات نشطة.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={isLoading}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>تحديث</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة إعلان جديد</span>
          </button>
        </div>
      </div>

      {/* Admin Verification Guard Banner */}
      {isVerifiedAdmin === false && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <p className="font-extrabold">يلزم توثيق جلسة المشرف عبر Google لإجراء التعديلات</p>
              <p className="text-amber-800">
                يمكنك معاينة القائمة المخزنة محلياً، ولحفظ أو حذف الإعلانات اضغط على زر التوثيق.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleVerifyGoogle()}
            disabled={isVerifyingGoogle}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer flex-shrink-0 disabled:opacity-60"
          >
            {isVerifyingGoogle ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-[#BCEBFF]" />
            )}
            <span>توثيق حساب المشرف</span>
          </button>
        </div>
      )}

      {/* Feedback Banner */}
      {banner && (
        <div
          role={banner.type === 'error' ? 'alert' : 'status'}
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            )}
            <span className="break-words">{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="إغلاق التنبيه"
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Unified Settings Card: Global Master Toggle + Square Size Control */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-200">
        {/* Global Master Toggle */}
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold font-tajawal text-[#071A3D]">
                التفعيل العام للنوافذ الإعلانية
              </h3>
              <span
                className={`text-xs font-extrabold ${
                  settings.enabled ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {settings.enabled ? '· مفعّل' : '· متوقف'}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {settings.enabled
                ? disabledPagesSet.size === 0
                  ? 'جميع النوافذ الإعلانية في الموقع تعمل حالياً وتعرض الإعلانات النشطة ضمن مواعيدها.'
                  : `النوافذ الإعلانية تعمل حالياً في ${enabledPagesCount} من ${AD_PAGE_DIRECTORY.length} صفحة حسب إعدادات خريطة التوضع أدناه.`
                : 'تم إيقاف عرض جميع الإعلانات مؤقتاً في الموقع بالكامل دون حذف أي إعلان.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.enabled}
            aria-label="تفعيل أو إيقاف النوافذ الإعلانية في الموقع"
            disabled={isTogglingGlobal || isLoading}
            onClick={() => void handleToggleGlobal()}
            className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-3 border transition-colors cursor-pointer disabled:opacity-60 flex-shrink-0 self-start sm:self-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16958E] focus-visible:ring-offset-2 ${
              settings.enabled
                ? 'bg-[#16958E] text-white border-[#16958E] hover:bg-[#127d77]'
                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
            }`}
          >
            {isTogglingGlobal ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span
                aria-hidden="true"
                className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                  settings.enabled ? 'bg-white/30 justify-start' : 'bg-slate-300 justify-end'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
              </span>
            )}
            <span>{settings.enabled ? 'إيقاف جميع الإعلانات' : 'تشغيل جميع الإعلانات'}</span>
          </button>
        </div>

        {/* Custom Square Ad Box Size Control */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSaveSlotSize();
          }}
          className="p-5 flex flex-col lg:flex-row lg:items-center gap-6"
        >
          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-extrabold font-tajawal text-[#071A3D] inline-flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-[#16958E]" aria-hidden="true" />
                  <span>حجم النافذة الإعلانية</span>
                </h3>
                <p className="text-xs text-slate-500">
                  يحافظ مربع الإعلان على نسبة 1:1 ويتكيّف تلقائياً مع عرض الشاشات الصغيرة دون تجاوز الحواف.
                </p>
              </div>
              <div className="text-xs font-extrabold text-[#071A3D] tabular-nums flex items-center gap-2">
                <span dir="ltr">{previewSlotSizePx} × {previewSlotSizePx} px</span>
                {hasUnsavedSizeChange && (
                  <span className="text-amber-700 font-bold">· غير محفوظ</span>
                )}
              </div>
            </div>

            {/* Quick Size Presets */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="مقاسات جاهزة للنافذة الإعلانية"
            >
              {AD_SLOT_SIZE_PRESETS.map((preset) => {
                const isSelected = previewSlotSizePx === preset.px && draftSizeValidation.valid;
                return (
                  <button
                    key={preset.px}
                    type="button"
                    disabled={isSavingSize || isLoading}
                    onClick={() => {
                      setDraftSizeInput(String(preset.px));
                      setSizeError(null);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16958E] disabled:opacity-60 ${
                      isSelected
                        ? 'bg-[#071A3D] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {preset.labelAr} ({preset.px})
                  </button>
                );
              })}
            </div>

            {/* Range Slider + Exact Pixel Input */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-7 space-y-1">
                <input
                  type="range"
                  dir="ltr"
                  min={MIN_AD_SLOT_SIZE_PX}
                  max={MAX_AD_SLOT_SIZE_PX}
                  step={10}
                  value={previewSlotSizePx}
                  disabled={isSavingSize || isLoading}
                  aria-label="شريط تحديد حجم مربع الإعلان بالبكسل"
                  onChange={(e) => {
                    setDraftSizeInput(e.target.value);
                    setSizeError(null);
                  }}
                  className="w-full h-2 accent-[#16958E] cursor-pointer disabled:opacity-60"
                />
                <div
                  dir="ltr"
                  className="flex items-center justify-between text-[11px] font-bold text-slate-400 tabular-nums"
                >
                  <span>{MIN_AD_SLOT_SIZE_PX} px</span>
                  <span>{DEFAULT_AD_SLOT_SIZE_PX} px</span>
                  <span>{MAX_AD_SLOT_SIZE_PX} px</span>
                </div>
              </div>

              <div className="sm:col-span-5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepDraftSize(-20)}
                  disabled={isSavingSize || isLoading || previewSlotSizePx <= MIN_AD_SLOT_SIZE_PX}
                  aria-label="تصغير حجم الإعلان بمقدار 20 بكسل"
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-[#071A3D] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="relative flex-1 min-w-0">
                  <label htmlFor="ad-slot-size-input" className="sr-only">
                    الحجم المخصص بالبكسل
                  </label>
                  <input
                    id="ad-slot-size-input"
                    type="number"
                    inputMode="numeric"
                    dir="ltr"
                    min={MIN_AD_SLOT_SIZE_PX}
                    max={MAX_AD_SLOT_SIZE_PX}
                    step={1}
                    value={draftSizeInput}
                    disabled={isSavingSize || isLoading}
                    onChange={(e) => {
                      setDraftSizeInput(e.target.value);
                      setSizeError(null);
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-extrabold text-[#071A3D] text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-[#16958E]"
                  />
                </div>
                <span className="text-xs font-bold text-slate-500 flex-shrink-0">بكسل</span>
                <button
                  type="button"
                  onClick={() => handleStepDraftSize(20)}
                  disabled={isSavingSize || isLoading || previewSlotSizePx >= MAX_AD_SLOT_SIZE_PX}
                  aria-label="تكبير حجم الإعلان بمقدار 20 بكسل"
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-[#071A3D] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {(sizeError || (!draftSizeValidation.valid && draftSizeInput.trim() !== '')) && (
              <p role="alert" className="text-xs font-bold text-rose-700">
                {sizeError || (draftSizeValidation.valid === false ? draftSizeValidation.error : '')}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={isSavingSize || isLoading || !hasUnsavedSizeChange}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16958E] focus-visible:ring-offset-2"
              >
                {isSavingSize ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSavingSize ? 'جاري الحفظ...' : 'حفظ الحجم'}</span>
              </button>

              {(savedSlotSizePx !== DEFAULT_AD_SLOT_SIZE_PX ||
                previewSlotSizePx !== DEFAULT_AD_SLOT_SIZE_PX) && (
                <button
                  type="button"
                  disabled={isSavingSize || isLoading}
                  onClick={() => {
                    if (savedSlotSizePx !== DEFAULT_AD_SLOT_SIZE_PX) {
                      void handleSaveSlotSize(DEFAULT_AD_SLOT_SIZE_PX);
                    } else {
                      setDraftSizeInput(String(DEFAULT_AD_SLOT_SIZE_PX));
                      setSizeError(null);
                    }
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>استعادة الافتراضي ({DEFAULT_AD_SLOT_SIZE_PX})</span>
                </button>
              )}

              <span className="text-[11px] text-slate-500 tabular-nums sm:ms-auto">
                المحفوظ حالياً: {savedSlotSizePx} بكسل
              </span>
            </div>
          </div>

          {/* Live Proportional Scale Preview */}
          <div className="lg:w-56 flex-shrink-0 border-t lg:border-t-0 lg:border-r border-slate-200 pt-4 lg:pt-0 lg:pr-6 flex flex-col items-center gap-2.5">
            <div
              aria-hidden="true"
              className="w-36 h-36 rounded-2xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center p-1 overflow-hidden"
            >
              <div
                style={{
                  width: `${Math.max(10, Math.min(100, (previewSlotSizePx / MAX_AD_SLOT_SIZE_PX) * 100))}%`,
                }}
                className="aspect-square rounded-lg overflow-hidden border border-[#16958E]/60 shadow-xs bg-gradient-to-br from-[#071A3D] to-[#16958E] flex items-center justify-center relative"
              >
                {sizePreviewSampleAd && !isSizePreviewSampleBroken ? (
                  <img
                    src={sizePreviewSampleAd.imageUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenThumbIds((prev) => ({
                        ...prev,
                        [sizePreviewSampleAd.id]: sizePreviewSampleAd.imageUrl,
                      }))
                    }
                    className="w-full h-full object-cover block"
                  />
                ) : (
                  previewSlotSizePx >= 260 && (
                    <span className="text-[10px] font-extrabold text-white/95 select-none">
                      إعلان
                    </span>
                  )
                )}
              </div>
            </div>
            <div className="text-center space-y-0.5 text-[11px] text-slate-500 tabular-nums">
              <p className="font-bold text-[#071A3D]">
                نسبة من عرض {MAX_AD_SLOT_SIZE_PX} بكسل
              </p>
              <p>
                على الجوال (375): {Math.min(previewSlotSizePx, 343)} بكسل
              </p>
            </div>
          </div>
        </form>
      </div>

      {/* Compact Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <p className="text-[11px] font-bold text-slate-500">إجمالي الإعلانات</p>
          <p className="text-2xl font-extrabold text-[#071A3D] mt-1 tabular-nums">
            {summary.total}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
          <p className="text-[11px] font-bold text-emerald-800">النشطة حالياً</p>
          <p className="text-2xl font-extrabold text-emerald-900 mt-1 tabular-nums">
            {summary.liveCount}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-[#16958E]" />
            <span>إجمالي المشاهدات</span>
          </p>
          <p className="text-2xl font-extrabold text-[#071A3D] mt-1 tabular-nums">
            {summary.totalViews.toLocaleString('en-US')}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <MousePointerClick className="w-3.5 h-3.5 text-[#16958E]" />
            <span>إجمالي النقرات</span>
          </p>
          <p className="text-2xl font-extrabold text-[#071A3D] mt-1 tabular-nums">
            {summary.totalClicks.toLocaleString('en-US')}
          </p>
        </div>
      </div>

      {/* Ads List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#071A3D]">
            قائمة الإعلانات ({ads.length})
          </h3>
          {ads.length > 1 && (
            <p className="text-[11px] text-slate-500">
              {isReordering
                ? 'جاري حفظ الترتيب...'
                : 'اسحب البطاقة أو استخدم أزرار الأعلى والأسفل لتغيير ترتيب الظهور.'}
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[0, 1].map((n) => (
              <div
                key={n}
                className="h-28 rounded-3xl bg-slate-100 border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : ads.length === 0 ? (
          <div className="p-10 rounded-3xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 text-[#16958E] flex items-center justify-center mx-auto shadow-xs">
              <ImageIcon className="w-7 h-7" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h4 className="text-base font-extrabold font-tajawal text-[#071A3D]">
                لا توجد إعلانات مضافة بعد
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                لا تظهر أي نوافذ إعلانية أو فراغات للطلاب حالياً. أضف أول إعلان مربع (1080×1080
                بكسل) ليظهر تلقائياً في النوافذ المخصصة.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة أول إعلان</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {ads.map((ad, index) => {
              const status = getAdScheduleStatus(ad);
              const meta = STATUS_META[status];
              const st = statsMap[ad.id];
              const views = st?.views ?? 0;
              const clicks = st?.clicks ?? 0;
              const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : null;
              const showThumb = Boolean(ad.imageUrl) && brokenThumbIds[ad.id] !== ad.imageUrl;
              const isDragTarget = dragOverAdId === ad.id && draggedAdId !== ad.id;
              const hasCta = hasValidAdCta(ad);

              return (
                <div
                  key={ad.id}
                  draggable={ads.length > 1 && !isReordering}
                  onDragStart={() => setDraggedAdId(ad.id)}
                  onDragEnd={() => {
                    setDraggedAdId(null);
                    setDragOverAdId(null);
                  }}
                  onDragOver={(e) => {
                    if (draggedAdId && draggedAdId !== ad.id) {
                      e.preventDefault();
                      setDragOverAdId(ad.id);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverAdId === ad.id) setDragOverAdId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnAd(ad.id);
                  }}
                  className={`p-4 rounded-3xl bg-white border transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs ${
                    isDragTarget
                      ? 'border-[#16958E] bg-[#BCEBFF]/15'
                      : draggedAdId === ad.id
                      ? 'border-slate-300 opacity-60'
                      : 'border-slate-200 hover:border-[#16958E]/60'
                  }`}
                >
                  {/* Left (RTL Right): Drag Handle + Thumbnail + Info */}
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                    {ads.length > 1 && (
                      <div
                        className="hidden sm:flex flex-col items-center gap-1 text-slate-400 cursor-grab active:cursor-grabbing flex-shrink-0 pt-1 sm:pt-0"
                        title="اسحب لإعادة الترتيب"
                      >
                        <GripVertical className="w-4 h-4" />
                        <span className="text-[11px] font-bold tabular-nums text-slate-500">
                          {index + 1}
                        </span>
                      </div>
                    )}

                    <div className="w-20 h-20 sm:w-24 sm:h-24 aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex-shrink-0 relative">
                      {showThumb ? (
                        <img
                          src={ad.imageUrl}
                          alt={ad.altText}
                          width={96}
                          height={96}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenThumbIds((prev) => ({ ...prev, [ad.id]: ad.imageUrl }))
                          }
                          className="w-full h-full object-cover block"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}
                      <span className="sm:hidden absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-[#071A3D]/80 text-white text-[10px] font-bold tabular-nums">
                        {index + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-[#071A3D] truncate max-w-full">
                          {ad.altText}
                        </h4>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-bold border ${meta.className}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClassName}`} />
                          {meta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#16958E]" />
                          <span>{ad.durationSeconds} ثانية</span>
                        </span>

                        {hasCta ? (
                          <a
                            href={ad.buttonUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#071A3D] font-bold hover:text-[#16958E] transition-colors truncate max-w-[240px]"
                          >
                            <span className="truncate">زر: {ad.buttonText}</span>
                            <ExternalLink className="w-3 h-3 flex-shrink-0 text-[#16958E]" />
                          </a>
                        ) : (
                          <span className="text-slate-400">بدون زر رابط</span>
                        )}
                      </div>

                      {(ad.startDate || ad.endDate) && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                          <Calendar className="w-3.5 h-3.5 text-[#16958E]" />
                          {ad.startDate && <span>من: {formatArabicDateTime(ad.startDate)}</span>}
                          {ad.endDate && <span>إلى: {formatArabicDateTime(ad.endDate)}</span>}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-slate-600 tabular-nums pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-slate-400" />
                          <span>{views.toLocaleString('en-US')} مشاهدة</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MousePointerClick className="w-3.5 h-3.5 text-slate-400" />
                          <span>{clicks.toLocaleString('en-US')} نقرة</span>
                        </span>
                        {ctr !== null && (
                          <span className="text-[#16958E]">نسبة النقر: {ctr}%</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 justify-end border-t md:border-t-0 border-slate-100 pt-3 md:pt-0 flex-shrink-0">
                    {ads.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleMoveAd(index, -1)}
                          disabled={index === 0 || isReordering}
                          title="تحريك للأعلى"
                          aria-label={`تحريك الإعلان ${ad.altText} للأعلى`}
                          className="min-w-[38px] min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveAd(index, 1)}
                          disabled={index === ads.length - 1 || isReordering}
                          title="تحريك للأسفل"
                          aria-label={`تحريك الإعلان ${ad.altText} للأسفل`}
                          className="min-w-[38px] min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleToggleAdActive(ad)}
                      disabled={togglingAdId === ad.id}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer disabled:opacity-60 ${
                        ad.active
                          ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      }`}
                    >
                      {togglingAdId === ad.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : ad.active ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      <span>{ad.active ? 'إيقاف' : 'تفعيل'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(ad)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#BCEBFF]/35 hover:bg-[#BCEBFF]/60 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#16958E]" />
                      <span>تعديل</span>
                    </button>

                    {confirmDeleteId === ad.id ? (
                      <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDeleteAd(ad.id)}
                          disabled={deletingAdId === ad.id}
                          className="text-xs font-extrabold text-rose-700 hover:underline cursor-pointer disabled:opacity-60"
                        >
                          {deletingAdId === ad.id ? 'جاري الحذف...' : 'تأكيد الحذف'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingAdId === ad.id}
                          className="text-xs font-bold text-slate-600 hover:underline cursor-pointer mr-1"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(ad.id)}
                        className="min-w-[38px] min-h-[38px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center transition-colors cursor-pointer"
                        title="حذف الإعلان"
                        aria-label={`حذف الإعلان ${ad.altText}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Per-Page Ad Placement Map */}
      <div
        id="ad-page-map"
        className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setShowSlotMap((prev) => !prev)}
          aria-expanded={showSlotMap}
          className="w-full p-4 sm:px-5 flex items-center justify-between gap-3 text-right hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#16958E]"
        >
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-[#16958E] flex-shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <div className="min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-2">
              <span className="text-sm font-extrabold font-tajawal text-[#071A3D]">
                خريطة توضع الإعلانات والتحكم بالصفحات
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {enabledPagesCount} من {AD_PAGE_DIRECTORY.length} صفحة مفعّلة · {AD_SLOT_DIRECTORY.length} موضعاً
              </span>
            </div>
          </div>
          {showSlotMap ? (
            <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
          )}
        </button>

        {showSlotMap && (
          <div className="border-t border-slate-200">
            <div className="px-4 sm:px-5 py-3 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200">
              <p className="text-xs text-slate-600 leading-relaxed">
                أوقف أو شغّل ظهور جميع النوافذ الإعلانية في كل صفحة بشكل مستقل. عند إيقاف صفحة تختفي
                إعلاناتها بالكامل دون ترك أي فراغ.
              </p>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  disabled={
                    togglingPageKey !== null ||
                    isTogglingGlobal ||
                    isLoading ||
                    disabledPagesSet.size === 0
                  }
                  onClick={() => void handleSetAllPagesVisibility(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#16958E] text-[#071A3D] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {togglingPageKey === 'all_on' ? 'جاري التشغيل...' : 'تشغيل الكل'}
                </button>
                <button
                  type="button"
                  disabled={
                    togglingPageKey !== null ||
                    isTogglingGlobal ||
                    isLoading ||
                    disabledPagesSet.size === AD_PAGE_DIRECTORY.length
                  }
                  onClick={() => void handleSetAllPagesVisibility(false)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {togglingPageKey === 'all_off' ? 'جاري الإيقاف...' : 'إيقاف الكل'}
                </button>
              </div>
            </div>

            {!settings.enabled && (
              <div className="px-4 sm:px-5 py-2.5 bg-amber-50 border-b border-amber-200 text-xs font-bold text-amber-900">
                التفعيل العام متوقف حالياً؛ يمكنك تعديل خيارات كل صفحة وستُطبّق تلقائياً فور إعادة تشغيل الإعلانات.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200">
              {AD_PAGE_DIRECTORY.map((page) => {
                const isPageOn = !disabledPagesSet.has(page.pageKey);
                const isBusy =
                  togglingPageKey === page.pageKey ||
                  togglingPageKey === 'all_on' ||
                  togglingPageKey === 'all_off';
                const slotCountLabel =
                  page.slots.length === 1
                    ? 'موضع واحد'
                    : page.slots.length === 2
                    ? 'موضعان'
                    : `${page.slots.length} مواضع`;

                return (
                  <div
                    key={page.pageKey}
                    className={`p-4 flex flex-col justify-between gap-2 transition-colors ${
                      isPageOn ? 'bg-white' : 'bg-slate-50/90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p
                        className={`text-sm font-extrabold truncate ${
                          isPageOn ? 'text-[#071A3D]' : 'text-slate-500'
                        }`}
                      >
                        {page.labelAr}
                      </p>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPageOn}
                        aria-label={`${isPageOn ? 'إيقاف' : 'تشغيل'} الإعلانات في صفحة ${page.labelAr}`}
                        disabled={togglingPageKey !== null || isTogglingGlobal || isLoading}
                        onClick={() => void handleTogglePageVisibility(page.pageKey, page.labelAr)}
                        className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16958E] ${
                          isPageOn
                            ? 'text-emerald-800 hover:bg-emerald-50'
                            : 'text-slate-500 hover:bg-slate-200/70'
                        }`}
                      >
                        <span>{isPageOn ? 'مفعّلة' : 'متوقفة'}</span>
                        {isBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin text-[#16958E]" />
                        ) : (
                          <span
                            aria-hidden="true"
                            className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                              isPageOn ? 'bg-[#16958E] justify-start' : 'bg-slate-300 justify-end'
                            }`}
                          >
                            <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
                          </span>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
                      {slotCountLabel} · {page.slots.map((s) => s.positionLabelAr.replace(' (أسفل شريط الأخبار)', '')).join(' · ')}
                    </p>

                    <p dir="ltr" className="text-[11px] font-mono text-slate-400 truncate text-left">
                      {page.slots.map((s) => s.slotId).join(' · ')}
                    </p>
                  </div>
                );
              })}

              {AD_PAGE_DIRECTORY.length % 2 === 1 && (
                <div className="hidden md:flex items-center justify-center p-4 bg-slate-50/60 text-xs text-slate-500 text-center leading-relaxed">
                  عند قلة عدد الإعلانات النشطة تُعرض النوافذ ذات الأولوية الأعلى فقط (بدءاً بالأعلى) دون تكرار.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Ad Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        maxWidth="2xl"
        title={editingAd ? 'تعديل الإعلان' : 'إضافة إعلان جديد'}
        subtitle="ارفع صورة مربعة واضحة وحدد مدة العرض والزر الاختياري"
        icon={<Megaphone className="w-5 h-5 text-[#16958E]" />}
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <button
              type="button"
              onClick={closeModal}
              disabled={isSaving || isProcessingImage}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="ad-banner-form"
              disabled={isSaving || isProcessingImage}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isSaving ? 'جاري الحفظ...' : editingAd ? 'حفظ التعديلات' : 'إضافة الإعلان'}</span>
            </button>
          </div>
        }
      >
        <form id="ad-banner-form" onSubmit={(e) => void handleSaveAd(e)} className="space-y-5 text-right">
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Live Preview + Upload */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-5">
              <p className="text-xs font-bold text-[#071A3D] mb-2 tabular-nums">
                معاينة فورية للنافذة ·{' '}
                <span className="font-normal text-slate-500">الحجم الحالي {savedSlotSizePx} بكسل</span>
              </p>
              <div className="w-full max-w-[240px] mx-auto rounded-3xl bg-white border border-[#BCEBFF] shadow-sm p-2 space-y-2">
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center">
                  {imageUrl.trim() && !previewImgError ? (
                    <img
                      src={imageUrl}
                      alt={altText || 'معاينة الإعلان'}
                      referrerPolicy="no-referrer"
                      onError={() => setPreviewImgError(true)}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-400 p-4 text-center">
                      <ImageIcon className="w-8 h-8" />
                      <span className="text-[11px] font-bold">مربع 1:1 (1080×1080)</span>
                    </div>
                  )}
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#071A3D]/80 text-white text-[10px] font-bold">
                    إعلان
                  </span>
                </div>

                {previewHasCta && (
                  <div className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#071A3D] text-white text-xs font-bold flex items-center justify-center gap-1.5">
                    <span className="truncate">{buttonText.trim()}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#BCEBFF] flex-shrink-0" />
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-7 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#071A3D] mb-1.5">
                  صورة الإعلان *
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleImageFileSelected(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingImage}
                  className="w-full min-h-[48px] px-4 py-3 rounded-2xl border-2 border-dashed border-[#16958E]/50 hover:border-[#16958E] bg-[#BCEBFF]/15 hover:bg-[#BCEBFF]/25 text-[#071A3D] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isProcessingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#16958E]" />
                      <span>جاري قص وضغط الصورة...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-[#16958E]" />
                      <span>{imageUrl ? 'تغيير الصورة من الجهاز' : 'رفع صورة من الجهاز'}</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  المقاس المثالي 1080×1080 بكسل (مربع 1:1). الصيغ المدعومة: JPG و PNG و WebP (حتى
                  15 ميجابايت). يتم القص التلقائي من المنتصف والضغط تلقائياً للحفظ السريع.
                </p>
                {imageMetaNote && (
                  <p className="text-[11px] font-bold text-emerald-700 mt-1">{imageMetaNote}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ad-image-url-input"
                  className="block text-[11px] font-bold text-slate-600 mb-1"
                >
                  أو رابط صورة مباشر (HTTPS — اختياري)
                </label>
                <input
                  id="ad-image-url-input"
                  type="url"
                  dir="ltr"
                  value={imageUrl.startsWith('data:') ? '' : imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setPreviewImgError(false);
                    setImageMetaNote(null);
                  }}
                  placeholder={
                    imageUrl.startsWith('data:')
                      ? 'تم رفع صورة مضغوطة من الجهاز'
                      : 'https://example.com/ad-square.webp'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16958E]"
                />
              </div>
            </div>
          </div>

          {/* Alt Text & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label
                htmlFor="ad-alt-input"
                className="block text-xs font-bold text-[#071A3D] mb-1"
              >
                النص البديل / وصف الإعلان (Alt) *
              </label>
              <input
                id="ad-alt-input"
                type="text"
                required
                maxLength={MAX_AD_ALT_LENGTH}
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="مثال: دورة أساسيات التشريح الطبي — التسجيل مفتوح"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16958E]"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="ad-duration-input"
                className="block text-xs font-bold text-[#071A3D] mb-1"
              >
                مدة العرض (ثانية) *
              </label>
              <input
                id="ad-duration-input"
                type="number"
                required
                min={MIN_AD_DURATION_SECONDS}
                max={MAX_AD_DURATION_SECONDS}
                step={1}
                value={durationSeconds}
                onChange={(e) => setDurationSeconds(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#16958E]"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                الافتراضي {DEFAULT_AD_DURATION_SECONDS} ثوانٍ (من {MIN_AD_DURATION_SECONDS} إلى{' '}
                {MAX_AD_DURATION_SECONDS})
              </p>
            </div>
          </div>

          {/* Optional CTA Button */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div>
              <h4 className="text-xs font-extrabold text-[#071A3D]">زر الإجراء أسفل الإعلان (اختياري)</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                إذا لم تُدخل نص الزر والرابط معاً، سيُعرض الإعلان بدون زر أسفله.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ad-btn-text-input"
                  className="block text-[11px] font-bold text-slate-700 mb-1"
                >
                  نص الزر
                </label>
                <input
                  id="ad-btn-text-input"
                  type="text"
                  maxLength={MAX_AD_BUTTON_TEXT_LENGTH}
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="مثال: سجّل الآن، تواصل واتساب..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16958E]"
                />
              </div>

              <div>
                <label
                  htmlFor="ad-btn-url-input"
                  className="block text-[11px] font-bold text-slate-700 mb-1"
                >
                  رابط الزر (https://)
                </label>
                <input
                  id="ad-btn-url-input"
                  type="url"
                  dir="ltr"
                  value={buttonUrl}
                  onChange={(e) => setButtonUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16958E]"
                />
              </div>
            </div>
          </div>

          {/* Optional Schedule Dates */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold text-[#071A3D]">جدولة فترة العرض (اختياري)</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  يظهر الإعلان تلقائياً خلال هذه الفترة فقط عند تحديدها.
                </p>
              </div>
              {(startDateLocal || endDateLocal) && (
                <button
                  type="button"
                  onClick={() => {
                    setStartDateLocal('');
                    setEndDateLocal('');
                  }}
                  className="text-[11px] font-bold text-[#16958E] hover:underline cursor-pointer"
                >
                  مسح التواريخ
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ad-start-date-input"
                  className="block text-[11px] font-bold text-slate-700 mb-1"
                >
                  تاريخ ووقت البداية
                </label>
                <input
                  id="ad-start-date-input"
                  type="datetime-local"
                  dir="ltr"
                  value={startDateLocal}
                  onChange={(e) => setStartDateLocal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16958E]"
                />
              </div>
              <div>
                <label
                  htmlFor="ad-end-date-input"
                  className="block text-[11px] font-bold text-slate-700 mb-1"
                >
                  تاريخ ووقت النهاية
                </label>
                <input
                  id="ad-end-date-input"
                  type="datetime-local"
                  dir="ltr"
                  value={endDateLocal}
                  onChange={(e) => setEndDateLocal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#16958E]"
                />
              </div>
            </div>
          </div>

          {/* Active Toggle */}
          <label className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 cursor-pointer">
            <div>
              <p className="text-xs font-extrabold text-[#071A3D]">تفعيل الإعلان</p>
              <p className="text-[11px] text-slate-500">
                عند الإيقاف يُحفظ الإعلان كمتوقف ولن يظهر للزوار حتى يتم تفعيله.
              </p>
            </div>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-5 h-5 accent-[#16958E] rounded cursor-pointer"
            />
          </label>
        </form>
      </Modal>
    </div>
  );
};
