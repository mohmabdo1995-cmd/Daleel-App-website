import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  FirebaseService,
  handleFirestoreError,
  isFirestoreQuotaError,
  isFirestoreQuotaExceeded,
  markFirestoreQuotaExceeded,
  OperationType,
} from './firebase';
import { AdBannerItem, AdPageKey, AdSettingsData, AdStatsItem } from '../types';
import { DataSyncService } from './dataSyncService';
import { FirestoreAuditMetrics } from './smartCache';
import { MedicalTermsService } from './medicalTermsService';
import {
  AD_BANNERS_COLLECTION,
  AD_SETTINGS_COLLECTION,
  AD_SETTINGS_DOC_ID,
  AD_STATS_COLLECTION,
  AdBannerInput,
  DEFAULT_AD_SETTINGS,
  ensureAdCollectionsRegistered,
  isValidAdId,
  normalizeDisabledAdPages,
  normalizeRawAdBanner,
  normalizeRawAdSettings,
  sanitizeAndValidateAdBanner,
  sortAdBanners,
  validateAdSlotSizePx,
} from './adValidation';

export interface AdSettingsPatch {
  enabled?: boolean;
  slotSizePx?: number;
  disabledPages?: AdPageKey[];
}

export * from './adValidation';

const SESSION_VIEWED_KEY = 'daleelak_ad_viewed_ids_v1';
const memoryViewedIds = new Set<string>();

function hasRecordedSessionImpression(adId: string): boolean {
  if (memoryViewedIds.has(adId)) return true;
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.sessionStorage.getItem(SESSION_VIEWED_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.includes(adId)) {
      memoryViewedIds.add(adId);
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

function markSessionImpressionRecorded(adId: string): void {
  memoryViewedIds.add(adId);
  if (typeof window === 'undefined') return;
  try {
    const raw = window.sessionStorage.getItem(SESSION_VIEWED_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
    if (!list.includes(adId)) {
      list.push(adId);
      window.sessionStorage.setItem(SESSION_VIEWED_KEY, JSON.stringify(list.slice(-100)));
    }
  } catch {
    // ignore storage errors
  }
}

function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

// Register immediately so DataSyncService knows about ad_settings and ad_banners
ensureAdCollectionsRegistered();

export class AdService {
  static async isVerifiedAdminSession(): Promise<boolean> {
    return MedicalTermsService.isVerifiedAdminFirebaseSession();
  }

  static async signInAdminWithGoogle(): Promise<{
    authorized: boolean;
    email: string | null;
    error?: string;
  }> {
    const res = await MedicalTermsService.signInAdminWithGoogle();
    return {
      authorized: res.authorized,
      email: res.email ?? null,
      error: res.error,
    };
  }

  static subscribeAdSettings(callback: (settings: AdSettingsData) => void): () => void {
    ensureAdCollectionsRegistered();
    return DataSyncService.subscribeCollection<AdSettingsData>('ad_settings', (data) => {
      callback(normalizeRawAdSettings(data as unknown as Record<string, unknown>));
    });
  }

  static subscribeActiveAds(callback: (ads: AdBannerItem[]) => void): () => void {
    ensureAdCollectionsRegistered();
    return DataSyncService.subscribeCollection<AdBannerItem[]>('ad_banners', (items) => {
      const list = Array.isArray(items) ? items : [];
      callback(sortAdBanners(list.filter((ad) => ad.active === true)));
    });
  }

  static async updateAdSettings(
    patch: AdSettingsPatch,
    currentSettings?: AdSettingsData,
    auditNote?: { action: string; details: string }
  ): Promise<AdSettingsData> {
    ensureAdCollectionsRegistered();
    const isAdmin = await this.isVerifiedAdminSession();
    if (!isAdmin) {
      throw new Error('يجب تسجيل الدخول كمشرف موثّق لتعديل إعدادات النوافذ الإعلانية.');
    }

    let validatedSlotSizePx: number | undefined;
    if (patch.slotSizePx !== undefined) {
      const checked = validateAdSlotSizePx(patch.slotSizePx);
      if (checked.valid === false) {
        throw new Error(checked.error);
      }
      validatedSlotSizePx = checked.value;
    }

    const docRef = doc(db, AD_SETTINGS_COLLECTION, AD_SETTINGS_DOC_ID);
    const path = `${AD_SETTINGS_COLLECTION}/${AD_SETTINGS_DOC_ID}`;
    let currentOp: OperationType = OperationType.GET;

    try {
      const snap = await getDoc(docRef);
      FirestoreAuditMetrics.recordGetDoc(AD_SETTINGS_COLLECTION, 1, false);
      const docExists = snap.exists();

      const base = docExists
        ? normalizeRawAdSettings(snap.data() as Record<string, unknown>)
        : normalizeRawAdSettings(
            (currentSettings || DEFAULT_AD_SETTINGS) as unknown as Record<string, unknown>
          );

      const nextEnabled =
        typeof patch.enabled === 'boolean' ? patch.enabled : base.enabled;
      const nextSlotSizePx =
        validatedSlotSizePx !== undefined ? validatedSlotSizePx : base.slotSizePx;
      const nextDisabledPages =
        patch.disabledPages !== undefined
          ? normalizeDisabledAdPages(patch.disabledPages)
          : base.disabledPages;

      const pagesChanged =
        nextDisabledPages.length !== base.disabledPages.length ||
        nextDisabledPages.some((key, idx) => key !== base.disabledPages[idx]);
      const hasChanges =
        nextEnabled !== base.enabled ||
        nextSlotSizePx !== base.slotSizePx ||
        pagesChanged;

      if (docExists && !hasChanges) {
        return base;
      }

      const nowIso = new Date().toISOString();
      const payload: AdSettingsData = {
        id: AD_SETTINGS_DOC_ID,
        enabled: nextEnabled,
        slotSizePx: nextSlotSizePx,
        disabledPages: nextDisabledPages,
        updatedAt: nowIso,
      };

      if (docExists) {
        currentOp = OperationType.UPDATE;
        await updateDoc(docRef, {
          enabled: nextEnabled,
          slotSizePx: nextSlotSizePx,
          disabledPages: nextDisabledPages,
          updatedAt: nowIso,
        });
      } else {
        currentOp = OperationType.CREATE;
        await setDoc(docRef, payload);
      }

      await DataSyncService.recordConfirmedMutation('ad_settings', {
        type: 'replace',
        data: payload,
      });

      const logAction =
        auditNote?.action ||
        (patch.enabled !== undefined
          ? nextEnabled
            ? 'تفعيل النوافذ الإعلانية'
            : 'إيقاف النوافذ الإعلانية'
          : 'تحديث إعدادات النوافذ الإعلانية');
      const logDetails =
        auditNote?.details ||
        `الحالة: ${nextEnabled ? 'مفعّل' : 'متوقف'} · الحجم: ${nextSlotSizePx}px · الصفحات الموقوفة: ${nextDisabledPages.length}`;

      FirebaseService.addAdminLog(logAction, logDetails).catch(() => {});

      return payload;
    } catch (err) {
      handleFirestoreError(err, currentOp, path);
    }
  }

  static async fetchAdminAdsWithStats(): Promise<{
    ads: AdBannerItem[];
    statsMap: Record<string, AdStatsItem>;
    settings: AdSettingsData;
  }> {
    ensureAdCollectionsRegistered();
    const isAdmin = await this.isVerifiedAdminSession();
    const fallbackSettingsRes = await DataSyncService.loadCollection<AdSettingsData>('ad_settings');
    const fallbackSettings = normalizeRawAdSettings(
      fallbackSettingsRes.data as unknown as Record<string, unknown>
    );

    if (!isAdmin || isFirestoreQuotaExceeded() || isBrowserOffline()) {
      const cachedAds = await DataSyncService.loadCollection<AdBannerItem[]>('ad_banners');
      return {
        ads: sortAdBanners(Array.isArray(cachedAds.data) ? cachedAds.data : []),
        statsMap: {},
        settings: fallbackSettings,
      };
    }

    try {
      const [adsSnap, statsSnap, settingsSnap] = await Promise.all([
        getDocs(collection(db, AD_BANNERS_COLLECTION)),
        getDocs(collection(db, AD_STATS_COLLECTION)),
        getDoc(doc(db, AD_SETTINGS_COLLECTION, AD_SETTINGS_DOC_ID)),
      ]);

      FirestoreAuditMetrics.recordGetDocs(AD_BANNERS_COLLECTION, adsSnap.size);
      FirestoreAuditMetrics.recordGetDocs(AD_STATS_COLLECTION, statsSnap.size);
      FirestoreAuditMetrics.recordGetDoc(AD_SETTINGS_COLLECTION, 1, false);

      const ads = sortAdBanners(
        adsSnap.docs.map((d) =>
          normalizeRawAdBanner(d.id, d.data() as Record<string, unknown>)
        )
      );

      const statsMap: Record<string, AdStatsItem> = {};
      for (const d of statsSnap.docs) {
        const raw = d.data() as Record<string, unknown>;
        statsMap[d.id] = {
          id: d.id,
          views: typeof raw.views === 'number' && Number.isFinite(raw.views) ? raw.views : 0,
          clicks: typeof raw.clicks === 'number' && Number.isFinite(raw.clicks) ? raw.clicks : 0,
          updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
        };
      }

      const settings: AdSettingsData = settingsSnap.exists()
        ? normalizeRawAdSettings(settingsSnap.data() as Record<string, unknown>)
        : { ...DEFAULT_AD_SETTINGS, disabledPages: [] };

      return { ads, statsMap, settings };
    } catch (err) {
      if (isFirestoreQuotaError(err)) {
        markFirestoreQuotaExceeded();
      }
      handleFirestoreError(err, OperationType.LIST, AD_BANNERS_COLLECTION);
    }
  }

  static async saveAdBanner(
    input: AdBannerInput,
    existingCreatedAt?: string
  ): Promise<AdBannerItem> {
    ensureAdCollectionsRegistered();
    const isAdmin = await this.isVerifiedAdminSession();
    if (!isAdmin) {
      throw new Error('يجب تسجيل الدخول كمشرف موثّق لإضافة أو تعديل الإعلانات.');
    }

    const isEditing = Boolean(input.id && isValidAdId(input.id));
    let preservedCreatedAt = existingCreatedAt;
    let docExists = false;

    if (isEditing && input.id) {
      try {
        const existingSnap = await getDoc(doc(db, AD_BANNERS_COLLECTION, input.id));
        FirestoreAuditMetrics.recordGetDoc(AD_BANNERS_COLLECTION, 1, false);
        docExists = existingSnap.exists();
        if (docExists) {
          const rawCreated = (existingSnap.data() as Record<string, unknown>).createdAt;
          if (typeof rawCreated === 'string' && rawCreated.trim()) {
            preservedCreatedAt = rawCreated.trim();
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `${AD_BANNERS_COLLECTION}/${input.id}`);
      }
    }

    const validated = sanitizeAndValidateAdBanner(input, preservedCreatedAt);
    if (validated.valid === false) {
      throw new Error(validated.error);
    }

    const item = validated.data;
    const docRef = doc(db, AD_BANNERS_COLLECTION, item.id);
    const path = `${AD_BANNERS_COLLECTION}/${item.id}`;

    try {
      if (docExists) {
        await updateDoc(docRef, {
          imageUrl: item.imageUrl,
          altText: item.altText,
          buttonText: item.buttonText,
          buttonUrl: item.buttonUrl,
          durationSeconds: item.durationSeconds,
          order: item.order,
          active: item.active,
          startDate: item.startDate || '',
          endDate: item.endDate || '',
          updatedAt: item.updatedAt,
        });
      } else {
        await setDoc(docRef, item);
        // Pre-initialize lightweight isolated stats document (0 views, 0 clicks)
        setDoc(doc(db, AD_STATS_COLLECTION, item.id), {
          id: item.id,
          views: 0,
          clicks: 0,
          updatedAt: item.updatedAt,
        }).catch(() => {});
      }

      await DataSyncService.recordConfirmedMutation(
        'ad_banners',
        item.active ? { type: 'upsert', item } : { type: 'delete', id: item.id }
      );

      FirebaseService.addAdminLog(
        docExists ? 'تعديل إعلان في النوافذ الإعلانية' : 'إضافة إعلان جديد',
        `${item.altText} (${item.durationSeconds}ث · ${item.active ? 'نشط' : 'متوقف'})`
      ).catch(() => {});

      return item;
    } catch (err) {
      handleFirestoreError(
        err,
        docExists ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    }
  }

  static async toggleAdBannerActive(
    ad: AdBannerItem,
    nextActive: boolean
  ): Promise<AdBannerItem> {
    ensureAdCollectionsRegistered();
    const isAdmin = await this.isVerifiedAdminSession();
    if (!isAdmin) {
      throw new Error('يجب تسجيل الدخول كمشرف موثّق لتغيير حالة الإعلان.');
    }

    const updatedAt = new Date().toISOString();
    const docRef = doc(db, AD_BANNERS_COLLECTION, ad.id);
    const path = `${AD_BANNERS_COLLECTION}/${ad.id}`;
    const updated: AdBannerItem = { ...ad, active: Boolean(nextActive), updatedAt };

    try {
      await updateDoc(docRef, {
        active: updated.active,
        updatedAt,
      });

      await DataSyncService.recordConfirmedMutation(
        'ad_banners',
        updated.active ? { type: 'upsert', item: updated } : { type: 'delete', id: updated.id }
      );

      FirebaseService.addAdminLog(
        updated.active ? 'تفعيل إعلان' : 'إيقاف إعلان',
        updated.altText
      ).catch(() => {});

      return updated;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  static async reorderAdBanners(orderedAds: AdBannerItem[]): Promise<AdBannerItem[]> {
    ensureAdCollectionsRegistered();
    const isAdmin = await this.isVerifiedAdminSession();
    if (!isAdmin) {
      throw new Error('يجب تسجيل الدخول كمشرف موثّق لإعادة ترتيب الإعلانات.');
    }

    const nowIso = new Date().toISOString();
    const batch = writeBatch(db);
    const updatedList: AdBannerItem[] = orderedAds.map((ad, index) => ({
      ...ad,
      order: index,
      updatedAt: nowIso,
    }));

    try {
      for (const item of updatedList) {
        if (!isValidAdId(item.id)) continue;
        batch.update(doc(db, AD_BANNERS_COLLECTION, item.id), {
          order: item.order,
          updatedAt: nowIso,
        });
      }
      await batch.commit();

      await DataSyncService.recordConfirmedMutation('ad_banners', {
        type: 'replace',
        data: updatedList.filter((item) => item.active === true),
      });

      FirebaseService.addAdminLog(
        'إعادة ترتيب الإعلانات',
        `تم حفظ ترتيب ${updatedList.length} إعلانات.`
      ).catch(() => {});

      return updatedList;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, AD_BANNERS_COLLECTION);
    }
  }

  static async deleteAdBanner(adId: string): Promise<void> {
    ensureAdCollectionsRegistered();
    const isAdmin = await this.isVerifiedAdminSession();
    if (!isAdmin) {
      throw new Error('يجب تسجيل الدخول كمشرف موثّق لحذف الإعلانات.');
    }
    if (!isValidAdId(adId)) {
      throw new Error('معرّف الإعلان غير صالح.');
    }

    const docRef = doc(db, AD_BANNERS_COLLECTION, adId);
    const path = `${AD_BANNERS_COLLECTION}/${adId}`;

    try {
      await deleteDoc(docRef);
      deleteDoc(doc(db, AD_STATS_COLLECTION, adId)).catch(() => {});

      await DataSyncService.recordConfirmedMutation('ad_banners', {
        type: 'delete',
        id: adId,
      });

      FirebaseService.addAdminLog('حذف إعلان', `المعرّف: ${adId}`).catch(() => {});
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }

  /**
   * Records a session-deduplicated impression on the tiny isolated ad_stats/{adId} document.
   * Silently no-ops offline, when quota is exceeded, or on any error.
   */
  static async recordAdImpression(adId: string): Promise<void> {
    if (!isValidAdId(adId) || isBrowserOffline() || isFirestoreQuotaExceeded()) return;
    if (hasRecordedSessionImpression(adId)) return;
    markSessionImpressionRecorded(adId);

    const ref = doc(db, AD_STATS_COLLECTION, adId);
    const updatedAt = new Date().toISOString();
    try {
      await updateDoc(ref, { views: increment(1), updatedAt });
    } catch {
      try {
        await setDoc(ref, { id: adId, views: 1, clicks: 0, updatedAt });
      } catch {
        // Silent failure: never disrupt the user or log console errors
      }
    }
  }

  /**
   * Records a CTA button click on the tiny isolated ad_stats/{adId} document.
   * Silently no-ops offline, when quota is exceeded, or on any error.
   */
  static async recordAdClick(adId: string): Promise<void> {
    if (!isValidAdId(adId) || isBrowserOffline() || isFirestoreQuotaExceeded()) return;

    const ref = doc(db, AD_STATS_COLLECTION, adId);
    const updatedAt = new Date().toISOString();
    try {
      await updateDoc(ref, { clicks: increment(1), updatedAt });
    } catch {
      try {
        await setDoc(ref, { id: adId, views: 0, clicks: 1, updatedAt });
      } catch {
        // Silent failure
      }
    }
  }
}
