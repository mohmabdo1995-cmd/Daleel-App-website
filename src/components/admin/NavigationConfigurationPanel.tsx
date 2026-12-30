import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DEFAULT_MOBILE_NAV_CONFIG,
  MobileNavDestinationId,
  MobileNavIconId,
  MobileNavItemConfig,
  NAV_DESTINATION_CATALOG,
  NAV_DESTINATION_MAP,
  NAV_ICON_CATALOG,
  getNavIconComponent,
  sanitizeMobileNavConfig,
} from '../../config/navigationCatalog';
import { FirebaseService, mapFirestoreErrorToArabic } from '../../services/firebase';

interface NavigationConfigurationPanelProps {
  initialConfig?: MobileNavItemConfig[];
  onSaved?: (savedConfig: MobileNavItemConfig[]) => void;
  onNotify?: (message: string) => void;
}

const DESTINATION_GROUPS: Array<'أساسي' | 'أكاديمي' | 'مجتمعي' | 'أدوات'> = [
  'أساسي',
  'أكاديمي',
  'مجتمعي',
  'أدوات',
];

const ICON_CATEGORIES: Array<'الكل' | 'أساسي' | 'أكاديمي' | 'طبي' | 'أدوات'> = [
  'الكل',
  'أساسي',
  'أكاديمي',
  'طبي',
  'أدوات',
];

export const NavigationConfigurationPanel: React.FC<NavigationConfigurationPanelProps> = ({
  initialConfig,
  onSaved,
  onNotify,
}) => {
  const [items, setItems] = useState<MobileNavItemConfig[]>(() =>
    sanitizeMobileNavConfig(initialConfig)
  );
  const [previewActivePos, setPreviewActivePos] = useState<number>(1);
  const [openIconPickerPos, setOpenIconPickerPos] = useState<number | null>(null);
  const [iconCategoryFilter, setIconCategoryFilter] = useState<
    'الكل' | 'أساسي' | 'أكاديمي' | 'طبي' | 'أدوات'
  >('الكل');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      setItems(sanitizeMobileNavConfig(initialConfig));
    }
  }, [initialConfig, hasUnsavedChanges]);

  const filteredIcons = useMemo(() => {
    if (iconCategoryFilter === 'الكل') return NAV_ICON_CATALOG;
    return NAV_ICON_CATALOG.filter((ic) => ic.category === iconCategoryFilter);
  }, [iconCategoryFilter]);

  const updateSlot = (index: number, patch: Partial<MobileNavItemConfig>) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, ...patch, position: index + 1 } : { ...item, position: idx + 1 }
      )
    );
    setHasUnsavedChanges(true);
    setSaveError(null);
  };

  const handleDestinationChange = (index: number, nextDestId: MobileNavDestinationId) => {
    const meta = NAV_DESTINATION_MAP[nextDestId];
    if (!meta) return;
    updateSlot(index, {
      destinationId: nextDestId,
      label: meta.defaultShortLabel,
      iconId: meta.defaultIconId,
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next.map((item, idx) => ({ ...item, position: idx + 1 }));
    });
    setHasUnsavedChanges(true);
    setSaveError(null);
    if (previewActivePos === index + 1) setPreviewActivePos(target + 1);
    else if (previewActivePos === target + 1) setPreviewActivePos(index + 1);
  };

  const handleResetDefaults = () => {
    setItems(DEFAULT_MOBILE_NAV_CONFIG.map((item) => ({ ...item })));
    setOpenIconPickerPos(null);
    setHasUnsavedChanges(true);
    setSaveError(null);
    onNotify?.('تمت استعادة الترتيب الافتراضي محلياً. اضغط حفظ لاعتماده للجميع.');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const sanitized = sanitizeMobileNavConfig(items);
      await FirebaseService.updateSiteConfig({ mobileNavConfig: sanitized });
      setItems(sanitized);
      setHasUnsavedChanges(false);
      onSaved?.(sanitized);
      onNotify?.('تم حفظ إعدادات كبسولة التنقل السفلية ومزامنتها مع المنصة بنجاح');
    } catch (err) {
      setSaveError(
        mapFirestoreErrorToArabic(
          err,
          'تعذّر حفظ إعدادات شريط التنقل حالياً. تأكد من صلاحية المشرف وأعد المحاولة.'
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-extrabold font-tajawal text-slate-900 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#16958E]" />
            <span>إدارة كبسولة التنقل السفلية</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            تحكّم في الوجهات الخمس وأسمائها وأيقوناتها وترتيبها في كبسولة الجوال العائمة، دون التأثير على القائمة الجانبية في سطح المكتب.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={isSaving}
            className="h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="h-10 px-4 rounded-xl bg-[#16958E] hover:bg-[#117973] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}</span>
          </button>
        </div>
      </div>

      {saveError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
          {saveError}
        </div>
      )}

      {hasUnsavedChanges && !saveError && (
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>لديك تعديلات غير محفوظة. اضغط «حفظ التغييرات» لتطبيقها فوراً على جميع المستخدمين.</span>
        </div>
      )}

      {/* Live Capsule Preview */}
      <div className="rounded-3xl bg-gradient-to-b from-[#EFF6F7] to-[#E2EEF0] border border-[#CFE2E6] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-extrabold text-[#071A3D]">معاينة حيّة لكبسولة الجوال (اضغط لاختبار التفعيل)</p>
          <span className="text-[11px] font-bold text-[#0E6D68]">5 مواضع ثابتة · RTL</span>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-[440px] bg-white/95 backdrop-blur-md border border-[#E1ECEF] rounded-[2rem] shadow-[0_10px_32px_rgba(7,26,61,0.13)] grid grid-cols-5 items-center gap-0.5 px-1.5 py-1.5">
            {items.map((item) => {
              const Icon = getNavIconComponent(item.iconId);
              const active = previewActivePos === item.position;
              return (
                <button
                  key={`preview-slot-${item.position}`}
                  type="button"
                  onClick={() => setPreviewActivePos(item.position)}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-[1.45rem] transition-all cursor-pointer min-h-[48px] min-w-0 ${
                    active ? 'bg-[#EAF7F7] text-[#16958E]' : 'text-[#64748B] hover:text-[#071A3D]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span
                    className={`text-[10px] leading-tight truncate max-w-full ${
                      active ? 'font-extrabold text-[#0E6D68]' : 'font-semibold'
                    }`}
                  >
                    {item.label || NAV_DESTINATION_MAP[item.destinationId]?.defaultShortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5 Configurable Slot Editors */}
      <div className="space-y-3">
        {items.map((item, idx) => {
          const Icon = getNavIconComponent(item.iconId);
          const destMeta = NAV_DESTINATION_MAP[item.destinationId];
          const isPickerOpen = openIconPickerPos === item.position;

          return (
            <div
              key={`config-slot-${idx}`}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-4 transition-colors hover:border-[#16958E]/40"
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                {/* Position Number & Reorder */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="w-9 h-9 rounded-xl bg-[#071A3D] text-white text-sm font-black font-mono flex items-center justify-center">
                    {idx + 1}
                  </div>
                  <div className="flex lg:flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-[#EAF7F7] text-slate-600 flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      title="تحريك للأعلى / اليمين"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-[#EAF7F7] text-slate-600 flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      title="تحريك للأسفل / اليسار"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Destination Select */}
                <div className="flex-1 min-w-0 space-y-1">
                  <label className="block text-[11px] font-bold text-slate-600">
                    الوجهة (الصفحة أو الأداة)
                  </label>
                  <select
                    value={item.destinationId}
                    onChange={(e) =>
                      handleDestinationChange(idx, e.target.value as MobileNavDestinationId)
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 focus:border-[#16958E] focus:outline-none text-xs font-bold text-slate-900"
                  >
                    {DESTINATION_GROUPS.map((group) => (
                      <optgroup key={group} label={group}>
                        {NAV_DESTINATION_CATALOG.filter((d) => d.group === group).map((dest) => (
                          <option key={dest.id} value={dest.id}>
                            {dest.titleAr}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {destMeta && (
                    <p className="text-[10px] text-slate-400 truncate">{destMeta.descriptionAr}</p>
                  )}
                </div>

                {/* Custom Short Label */}
                <div className="w-full lg:w-44 space-y-1 flex-shrink-0">
                  <label className="block text-[11px] font-bold text-slate-600">
                    الاسم المختصر (حد 24 حرفاً)
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={item.label}
                    onChange={(e) => updateSlot(idx, { label: e.target.value })}
                    placeholder={destMeta?.defaultShortLabel || 'الاسم'}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 focus:border-[#16958E] focus:outline-none text-xs font-bold text-slate-900"
                  />
                </div>

                {/* Icon Picker Trigger */}
                <div className="w-full lg:w-40 space-y-1 flex-shrink-0">
                  <label className="block text-[11px] font-bold text-slate-600">الأيقونة</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIconCategoryFilter('الكل');
                      setOpenIconPickerPos(isPickerOpen ? null : item.position);
                    }}
                    className={`w-full h-10 px-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isPickerOpen
                        ? 'bg-[#EAF7F7] border-[#16958E] text-[#0E6D68]'
                        : 'bg-white border-slate-200 hover:border-[#16958E] text-slate-800'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Icon className="w-4 h-4 text-[#16958E] flex-shrink-0" />
                      <span className="truncate">
                        {NAV_ICON_CATALOG.find((ic) => ic.id === item.iconId)?.labelAr || item.iconId}
                      </span>
                    </span>
                    <span className="text-[10px] text-slate-400">تغيير</span>
                  </button>
                </div>
              </div>

              {/* Built-in Categorized Lucide Icon Picker */}
              {isPickerOpen && (
                <div className="rounded-2xl bg-white border border-[#16958E]/30 p-3.5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ICON_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setIconCategoryFilter(cat)}
                          className={`h-7 px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            iconCategoryFilter === cat
                              ? 'bg-[#071A3D] text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenIconPickerPos(null)}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
                      aria-label="إغلاق منتقي الأيقونات"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-56 overflow-y-auto p-0.5">
                    {filteredIcons.map((entry) => {
                      const EntryIcon = entry.component;
                      const selected = item.iconId === entry.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => {
                            updateSlot(idx, { iconId: entry.id as MobileNavIconId });
                            setOpenIconPickerPos(null);
                          }}
                          className={`relative flex flex-col items-center justify-center gap-1 p-2 rounded-xl border text-center transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#EAF7F7] border-[#16958E] text-[#0E6D68]'
                              : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-700'
                          }`}
                          title={entry.labelAr}
                        >
                          {selected && (
                            <Check className="w-3 h-3 text-[#16958E] absolute top-1 left-1" />
                          )}
                          <EntryIcon className="w-4 h-4" />
                          <span className="text-[9px] font-bold leading-tight truncate w-full">
                            {entry.labelAr}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
