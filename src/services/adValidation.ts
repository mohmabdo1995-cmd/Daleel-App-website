import {
  AdBannerItem,
  AdScheduleStatus,
  AdSettingsData,
  AdSlotId,
} from '../types';
import { DataSyncService } from './dataSyncService';
import {
  validateAdImageUrlValue,
  validateHttpUrlStrict,
} from './imageProcessor';

export const AD_SETTINGS_COLLECTION = 'ad_settings';
export const AD_SETTINGS_DOC_ID = 'global';
export const AD_BANNERS_COLLECTION = 'ad_banners';
export const AD_STATS_COLLECTION = 'ad_stats';

export const MIN_AD_DURATION_SECONDS = 2;
export const DEFAULT_AD_DURATION_SECONDS = 6;
export const MAX_AD_DURATION_SECONDS = 120;
export const MAX_AD_ALT_LENGTH = 200;
export const MAX_AD_BUTTON_TEXT_LENGTH = 60;
export const MAX_AD_BUTTON_URL_LENGTH = 2000;
export const MAX_AD_DATE_LENGTH = 40;
export const MAX_AD_ORDER = 10000;

export const DEFAULT_AD_SETTINGS: AdSettingsData = {
  id: AD_SETTINGS_DOC_ID,
  enabled: true,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export interface AdSlotDescriptor {
  slotId: AdSlotId;
  pageLabelAr: string;
  positionLabelAr: string;
  slotIndex: number;
  kind: 'top' | 'mid';
}

export const AD_SLOT_DIRECTORY: AdSlotDescriptor[] = [
  { slotId: 'landing_top', pageLabelAr: 'الصفحة الترحيبية', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'home_top', pageLabelAr: 'لوحة تحكم دليلك', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'home_mid_1', pageLabelAr: 'لوحة تحكم دليلك', positionLabelAr: 'بين بطاقة الجدول وبطاقات الأقسام الثلاثة', slotIndex: 1, kind: 'mid' },
  { slotId: 'home_mid_2', pageLabelAr: 'لوحة تحكم دليلك', positionLabelAr: 'بين الأقسام الثلاثة والمواد الدراسية السريعة', slotIndex: 2, kind: 'mid' },
  { slotId: 'college_top', pageLabelAr: 'معلومات الكلية', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'college_mid_1', pageLabelAr: 'معلومات الكلية', positionLabelAr: 'بين «نظرة عامة» و«نظام الدراسة»', slotIndex: 1, kind: 'mid' },
  { slotId: 'college_mid_2', pageLabelAr: 'معلومات الكلية', positionLabelAr: 'قبل «نصائح توجيهية للطلاب المستجدين»', slotIndex: 2, kind: 'mid' },
  { slotId: 'subjects_top', pageLabelAr: 'المواد الدراسية', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'subjects_mid_1', pageLabelAr: 'المواد الدراسية', positionLabelAr: 'بعد أول 3 مواد (عند توفر أكثر من 3)', slotIndex: 1, kind: 'mid' },
  { slotId: 'subjects_mid_2', pageLabelAr: 'المواد الدراسية', positionLabelAr: 'بعد المادة السادسة (عند توفر أكثر من 6)', slotIndex: 2, kind: 'mid' },
  { slotId: 'subject_detail_top', pageLabelAr: 'تفاصيل المادة', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'resources_top', pageLabelAr: 'مصادر الدراسة', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'resources_mid_1', pageLabelAr: 'مصادر الدراسة', positionLabelAr: 'بعد أول 4 مصادر (عند توفر 5 فأكثر)', slotIndex: 1, kind: 'mid' },
  { slotId: 'schedule_top', pageLabelAr: 'جدول المحاضرات', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'schedule_mid_1', pageLabelAr: 'جدول المحاضرات', positionLabelAr: 'بين التقويم ولوحة اليوم المحدد (أو منتصف القائمة)', slotIndex: 1, kind: 'mid' },
  { slotId: 'articles_top', pageLabelAr: 'المقالات والأبحاث', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'articles_mid_1', pageLabelAr: 'المقالات والأبحاث', positionLabelAr: 'بعد أول 3 مقالات (عند توفر 5 فأكثر)', slotIndex: 1, kind: 'mid' },
  { slotId: 'dictionary_top', pageLabelAr: 'فهرس المصطلحات الطبية', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'dictionary_mid_1', pageLabelAr: 'فهرس المصطلحات الطبية', positionLabelAr: 'بعد المصطلح التاسع', slotIndex: 1, kind: 'mid' },
  { slotId: 'dictionary_mid_2', pageLabelAr: 'فهرس المصطلحات الطبية', positionLabelAr: 'بعد المصطلح الثامن عشر', slotIndex: 2, kind: 'mid' },
  { slotId: 'videos_top', pageLabelAr: 'المكتبة المرئية', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'videos_mid_1', pageLabelAr: 'المكتبة المرئية', positionLabelAr: 'بعد أول 3 فيديوهات (عند توفر 5 فأكثر)', slotIndex: 1, kind: 'mid' },
  { slotId: 'innova_top', pageLabelAr: 'جمعية إنوفا INNOVA', positionLabelAr: 'أعلى الصفحة (أسفل شريط الأخبار)', slotIndex: 0, kind: 'top' },
  { slotId: 'innova_mid_1', pageLabelAr: 'جمعية إنوفا INNOVA', positionLabelAr: 'بين أعضاء المجلس والمقالات والفعاليات', slotIndex: 1, kind: 'mid' },
];

const AD_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

export function isValidAdId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && AD_ID_REGEX.test(id);
}

export function createAdDocId(): string {
  const random = Math.random().toString(36).slice(2, 8);
  const raw = `ad_${Date.now().toString(36)}_${random}`.replace(/[^a-zA-Z0-9_\-]/g, '');
  return raw.slice(0, 128);
}

export function isValidAdHttpUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  return validateHttpUrlStrict(trimmed, MAX_AD_BUTTON_URL_LENGTH).valid;
}

export function hasValidAdCta(ad: Pick<AdBannerItem, 'buttonText' | 'buttonUrl'>): boolean {
  return (ad.buttonText || '').trim().length > 0 && isValidAdHttpUrl(ad.buttonUrl || '');
}

export function parseOptionalAdDateMs(dateStr?: string): number | null {
  const trimmed = (dateStr || '').trim();
  if (!trimmed) return null;
  const parsed = Date.parse(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function normalizeAdDateForStorage(value?: string): string {
  const trimmed = (value || '').trim();
  if (!trimmed) return '';
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, MAX_AD_DATE_LENGTH);
}

export function formatIsoToDateTimeLocal(iso?: string): string {
  const trimmed = (iso || '').trim();
  if (!trimmed) return '';
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(
    parsed.getHours()
  )}:${pad(parsed.getMinutes())}`;
}

export function isAdWithinSchedule(
  ad: Pick<AdBannerItem, 'startDate' | 'endDate'>,
  nowMs = Date.now()
): boolean {
  const startMs = parseOptionalAdDateMs(ad.startDate);
  const endMs = parseOptionalAdDateMs(ad.endDate);
  if (startMs !== null && nowMs < startMs) return false;
  if (endMs !== null && nowMs > endMs) return false;
  return true;
}

export function getAdScheduleStatus(
  ad: Pick<AdBannerItem, 'active' | 'startDate' | 'endDate'>,
  nowMs = Date.now()
): AdScheduleStatus {
  if (!ad.active) return 'paused';
  const startMs = parseOptionalAdDateMs(ad.startDate);
  const endMs = parseOptionalAdDateMs(ad.endDate);
  if (endMs !== null && nowMs > endMs) return 'expired';
  if (startMs !== null && nowMs < startMs) return 'scheduled';
  return 'active';
}

export function isAdPubliclyVisible(
  ad: Pick<AdBannerItem, 'active' | 'startDate' | 'endDate' | 'imageUrl'>,
  nowMs = Date.now()
): boolean {
  if (!ad.active) return false;
  if (!(ad.imageUrl || '').trim()) return false;
  return isAdWithinSchedule(ad, nowMs);
}

export function sortAdBanners(items: AdBannerItem[]): AdBannerItem[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    const createdDiff = (a.createdAt || '').localeCompare(b.createdAt || '');
    if (createdDiff !== 0) return createdDiff;
    return (a.id || '').localeCompare(b.id || '');
  });
}

export interface AdBannerInput {
  id?: string;
  imageUrl: string;
  altText: string;
  buttonText?: string;
  buttonUrl?: string;
  durationSeconds?: number;
  order?: number;
  active?: boolean;
  startDate?: string;
  endDate?: string;
}

export function sanitizeAndValidateAdBanner(
  input: AdBannerInput,
  existingCreatedAt?: string
): { valid: true; data: AdBannerItem } | { valid: false; error: string } {
  const imageCheck = validateAdImageUrlValue(input.imageUrl);
  if (imageCheck.valid === false) {
    return { valid: false, error: imageCheck.error };
  }

  const altText = (input.altText || '').trim();
  if (altText.length < 1 || altText.length > MAX_AD_ALT_LENGTH) {
    return {
      valid: false,
      error: `يرجى إدخال نص بديل (Alt) واضح للإعلان (من 1 إلى ${MAX_AD_ALT_LENGTH} حرفاً).`,
    };
  }

  const buttonText = (input.buttonText || '').trim();
  if (buttonText.length > MAX_AD_BUTTON_TEXT_LENGTH) {
    return {
      valid: false,
      error: `نص الزر يجب ألا يتجاوز ${MAX_AD_BUTTON_TEXT_LENGTH} حرفاً.`,
    };
  }

  const rawButtonUrl = (input.buttonUrl || '').trim();
  let buttonUrl = '';
  if (rawButtonUrl.length > 0) {
    const urlCheck = validateHttpUrlStrict(rawButtonUrl, MAX_AD_BUTTON_URL_LENGTH);
    if (urlCheck.valid === false) {
      return { valid: false, error: `رابط الزر غير صالح: ${urlCheck.error}` };
    }
    buttonUrl = urlCheck.normalized;
  }

  const durationRaw =
    typeof input.durationSeconds === 'number' && Number.isFinite(input.durationSeconds)
      ? Math.round(input.durationSeconds)
      : DEFAULT_AD_DURATION_SECONDS;

  if (durationRaw < MIN_AD_DURATION_SECONDS || durationRaw > MAX_AD_DURATION_SECONDS) {
    return {
      valid: false,
      error: `مدة عرض الإعلان يجب أن تكون بين ${MIN_AD_DURATION_SECONDS} و ${MAX_AD_DURATION_SECONDS} ثانية.`,
    };
  }

  const orderRaw =
    typeof input.order === 'number' && Number.isFinite(input.order)
      ? Math.round(input.order)
      : 0;
  const order = Math.max(0, Math.min(MAX_AD_ORDER, orderRaw));

  const rawStart = (input.startDate || '').trim();
  const rawEnd = (input.endDate || '').trim();
  const startDate = rawStart ? normalizeAdDateForStorage(rawStart) : '';
  const endDate = rawEnd ? normalizeAdDateForStorage(rawEnd) : '';

  if (rawStart && !startDate) {
    return { valid: false, error: 'صيغة تاريخ بداية العرض غير صالحة.' };
  }
  if (rawEnd && !endDate) {
    return { valid: false, error: 'صيغة تاريخ نهاية العرض غير صالحة.' };
  }
  if (startDate && endDate && Date.parse(endDate) < Date.parse(startDate)) {
    return {
      valid: false,
      error: 'تاريخ نهاية العرض يجب أن يكون بعد أو مساوياً لتاريخ البداية.',
    };
  }

  const id = input.id && isValidAdId(input.id) ? input.id : createAdDocId();
  const nowIso = new Date().toISOString();

  const item: AdBannerItem = {
    id,
    imageUrl: imageCheck.normalized,
    altText,
    buttonText,
    buttonUrl,
    durationSeconds: durationRaw,
    order,
    active: input.active !== false,
    startDate,
    endDate,
    createdAt: existingCreatedAt && existingCreatedAt.trim() ? existingCreatedAt.trim() : nowIso,
    updatedAt: nowIso,
  };

  return { valid: true, data: item };
}

/**
 * Picks a staggered starting index for a slot, preferring an ad index not currently
 * claimed by another mounted slot on the same page.
 */
export function pickInitialSlotAdIndex(
  slotIndex: number,
  totalAds: number,
  otherClaimedIndices: Iterable<number>
): number {
  if (totalAds <= 0) return 0;
  const claimed = new Set(otherClaimedIndices);
  const preferred = ((slotIndex % totalAds) + totalAds) % totalAds;
  if (!claimed.has(preferred)) return preferred;
  for (let offset = 1; offset < totalAds; offset++) {
    const candidate = (preferred + offset) % totalAds;
    if (!claimed.has(candidate)) return candidate;
  }
  return preferred;
}

/**
 * Advances a slot to the next ad index while avoiding duplicating any ad
 * currently visible in another slot whenever enough ads exist.
 */
export function pickNextNonDuplicateAdIndex(
  currentIndex: number,
  totalAds: number,
  otherClaimedIndices: Iterable<number>
): number {
  if (totalAds <= 1) return 0;
  const claimed = new Set(otherClaimedIndices);
  const safeCurrent = ((currentIndex % totalAds) + totalAds) % totalAds;
  for (let offset = 1; offset < totalAds; offset++) {
    const candidate = (safeCurrent + offset) % totalAds;
    if (!claimed.has(candidate)) return candidate;
  }
  return (safeCurrent + 1) % totalAds;
}

export function normalizeRawAdBanner(id: string, raw: Record<string, unknown>): AdBannerItem {
  const durationRaw =
    typeof raw.durationSeconds === 'number' && Number.isFinite(raw.durationSeconds)
      ? Math.round(raw.durationSeconds)
      : DEFAULT_AD_DURATION_SECONDS;
  const durationSeconds = Math.max(
    MIN_AD_DURATION_SECONDS,
    Math.min(MAX_AD_DURATION_SECONDS, durationRaw)
  );
  const orderRaw =
    typeof raw.order === 'number' && Number.isFinite(raw.order) ? Math.round(raw.order) : 0;

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : id,
    imageUrl: typeof raw.imageUrl === 'string' ? raw.imageUrl : '',
    altText: typeof raw.altText === 'string' ? raw.altText : 'إعلان',
    buttonText: typeof raw.buttonText === 'string' ? raw.buttonText : '',
    buttonUrl: typeof raw.buttonUrl === 'string' ? raw.buttonUrl : '',
    durationSeconds,
    order: Math.max(0, Math.min(MAX_AD_ORDER, orderRaw)),
    active: raw.active === true,
    startDate: typeof raw.startDate === 'string' ? raw.startDate : '',
    endDate: typeof raw.endDate === 'string' ? raw.endDate : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  };
}

let adCollectionsRegistered = false;

export function ensureAdCollectionsRegistered(force = false): void {
  if (adCollectionsRegistered && !force) return;
  adCollectionsRegistered = true;

  DataSyncService.registerCollection<AdSettingsData>({
    key: 'ad_settings',
    firestoreCollection: AD_SETTINGS_COLLECTION,
    docId: AD_SETTINGS_DOC_ID,
    defaultValue: DEFAULT_AD_SETTINGS,
    isArray: false,
    normalizeItem: (_id, raw) => ({
      id: AD_SETTINGS_DOC_ID,
      enabled: raw.enabled !== false,
      updatedAt:
        typeof raw.updatedAt === 'string' && raw.updatedAt
          ? raw.updatedAt
          : DEFAULT_AD_SETTINGS.updatedAt,
    }),
  });

  DataSyncService.registerCollection<AdBannerItem[]>({
    key: 'ad_banners',
    firestoreCollection: AD_BANNERS_COLLECTION,
    defaultValue: [],
    isArray: true,
    updatedAtField: 'updatedAt',
    activeOnly: true,
    normalizeItem: normalizeRawAdBanner,
    sortItems: (items) => sortAdBanners(items as AdBannerItem[]),
  });
}
