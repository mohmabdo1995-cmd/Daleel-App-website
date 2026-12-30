import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutGrid,
  Loader2,
  Lock,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import {
  DEFAULT_FEATURED_CARD_ORDER,
  DEFAULT_HOME_SECTION_ORDER,
  DEFAULT_MEDIUM_CARD_ORDER,
  FEATURED_CARD_LABELS,
  FeaturedCardId,
  HOME_SECTION_LABELS,
  HomeSectionId,
  MEDIUM_CARD_LABELS,
  MediumCardId,
  VISIBILITY_CONTROL_CATALOG,
  VisibilityControlItem,
  sanitizeFeaturedCardOrder,
  sanitizeHomeSectionOrder,
  sanitizeMediumCardOrder,
} from '../../config/visibilityRegistry';
import {
  DEFAULT_SITE_CONFIG,
  FirebaseService,
  SectionVisibility,
  SiteConfig,
  mapFirestoreErrorToArabic,
} from '../../services/firebase';

interface VisibilityAndOrderPanelProps {
  config: SiteConfig;
  onSaved?: (updated: Partial<SiteConfig>) => void;
  onNotify?: (message: string) => void;
}

type InnerTab = 'pages' | 'home' | 'features';

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const temp = next[index];
  next[index] = next[target];
  next[target] = temp;
  return next;
}

export const VisibilityAndOrderPanel: React.FC<VisibilityAndOrderPanelProps> = ({
  config,
  onSaved,
  onNotify,
}) => {
  const [innerTab, setInnerTab] = useState<InnerTab>('pages');
  const [visibility, setVisibility] = useState<SectionVisibility>(() => ({
    ...DEFAULT_SITE_CONFIG.sectionVisibility,
    ...(config.sectionVisibility || {}),
  }));
  const [homeOrder, setHomeOrder] = useState<HomeSectionId[]>(() =>
    sanitizeHomeSectionOrder(config.homeSectionOrder)
  );
  const [featuredOrder, setFeaturedOrder] = useState<FeaturedCardId[]>(() =>
    sanitizeFeaturedCardOrder(config.featuredCardOrder)
  );
  const [mediumOrder, setMediumOrder] = useState<MediumCardId[]>(() =>
    sanitizeMediumCardOrder(config.mediumCardOrder)
  );

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      setVisibility({
        ...DEFAULT_SITE_CONFIG.sectionVisibility,
        ...(config.sectionVisibility || {}),
      });
      setHomeOrder(sanitizeHomeSectionOrder(config.homeSectionOrder));
      setFeaturedOrder(sanitizeFeaturedCardOrder(config.featuredCardOrder));
      setMediumOrder(sanitizeMediumCardOrder(config.mediumCardOrder));
    }
  }, [config, hasUnsavedChanges]);

  const counts = useMemo(() => {
    const total = VISIBILITY_CONTROL_CATALOG.length;
    const enabled = VISIBILITY_CONTROL_CATALOG.filter(
      (item) => visibility[item.key] !== false
    ).length;
    const hidden = total - enabled;
    return { total, enabled, hidden };
  }, [visibility]);

  const groupedControls = useMemo(() => {
    const pages: VisibilityControlItem[] = [];
    const homeCards: VisibilityControlItem[] = [];
    const features: VisibilityControlItem[] = [];
    for (const item of VISIBILITY_CONTROL_CATALOG) {
      if (item.group === 'pages') pages.push(item);
      else if (item.group === 'home_cards') homeCards.push(item);
      else features.push(item);
    }
    return { pages, homeCards, features };
  }, []);

  const handleToggle = (key: keyof SectionVisibility) => {
    setVisibility((prev) => ({
      ...prev,
      [key]: prev[key] === false ? true : false,
    }));
    setHasUnsavedChanges(true);
    setSaveError(null);
    setSaveSuccess(null);
  };

  const handleResetDefaults = () => {
    setVisibility({ ...DEFAULT_SITE_CONFIG.sectionVisibility });
    setHomeOrder([...DEFAULT_HOME_SECTION_ORDER]);
    setFeaturedOrder([...DEFAULT_FEATURED_CARD_ORDER]);
    setMediumOrder([...DEFAULT_MEDIUM_CARD_ORDER]);
    setHasUnsavedChanges(true);
    setSaveError(null);
    setSaveSuccess(null);
    onNotify?.('تمت استعادة الإعدادات الافتراضية محلياً. اضغط حفظ لاعتمادها للجميع.');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(null);
    try {
      const payload: Partial<SiteConfig> = {
        sectionVisibility: visibility,
        homeSectionOrder: sanitizeHomeSectionOrder(homeOrder),
        featuredCardOrder: sanitizeFeaturedCardOrder(featuredOrder),
        mediumCardOrder: sanitizeMediumCardOrder(mediumOrder),
      };
      await FirebaseService.updateSiteConfig(payload);
      setHasUnsavedChanges(false);
      setSaveSuccess('تم حفظ إعدادات الظهور وترتيب الصفحة الرئيسية وتطبيقها لجميع المستخدمين فوراً.');
      onSaved?.(payload);
      onNotify?.('تم حفظ إعدادات الظهور والترتيب بنجاح ✅');
    } catch (err) {
      const msg = mapFirestoreErrorToArabic(
        err,
        'تعذر حفظ إعدادات الظهور والترتيب. تأكد من صلاحية حساب المشرف واتصالك.'
      );
      setSaveError(msg);
      onNotify?.(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const renderToggleRow = (item: VisibilityControlItem) => {
    const isEnabled = visibility[item.key] !== false;
    return (
      <div
        key={item.key}
        className={`rounded-2xl border p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors ${
          isEnabled
            ? 'bg-white border-[#E3EDF0] hover:border-[#16958E]/40'
            : 'bg-slate-50 border-slate-200/80 opacity-85'
        }`}
      >
        <div className="min-w-0 text-right flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-extrabold text-[#071A3D]">
              {item.labelAr}
            </span>
            {!isEnabled && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/70">
                مخفي عن الزوار والروابط المباشرة
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#5C6F7E] mt-0.5 leading-relaxed">
            {item.descriptionAr}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleToggle(item.key)}
          aria-pressed={isEnabled}
          className={`flex-shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer active:scale-95 ${
            isEnabled
              ? 'bg-[#16958E] hover:bg-[#117973] text-white shadow-xs'
              : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
          }`}
        >
          {isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{isEnabled ? 'ظاهر' : 'مخفي'}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#EEF4F6] pb-4 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-black text-[#071A3D] flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[#16958E]" />
            <span>الظهور وترتيب الصفحة الرئيسية</span>
          </h2>
          <p className="text-xs text-[#5C6F7E] leading-relaxed max-w-2xl">
            تحكّم في إظهار أو إخفاء أي صفحة أو بطاقة أو زر أو ميزة في كامل المنصة، وأعد ترتيب أقسام
            وبطاقات الصفحة الرئيسية. تُحفظ التغييرات في قاعدة البيانات وتُطبّق على جميع المستخدمين؛
            والصفحات المخفية تختفي من كل القوائم ولا تفتح عبر روابطها المباشرة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={isSaving}
            className="h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="h-10 px-5 rounded-xl bg-[#16958E] hover:bg-[#117973] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-60"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'جارٍ الحفظ...' : 'حفظ ونشر للجميع'}</span>
          </button>
        </div>
      </div>

      {/* Status & Banners */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAF7F7] text-[#0E6D68] font-bold border border-[#BFE5DF]">
          <Eye className="w-3.5 h-3.5" />
          ظاهر: {counts.enabled} / {counts.total}
        </span>
        {counts.hidden > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 font-bold border border-rose-200/80">
            <EyeOff className="w-3.5 h-3.5" />
            مخفي: {counts.hidden}
          </span>
        )}
        {hasUnsavedChanges && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-bold border border-amber-200">
            توجد تغييرات غير محفوظة — اضغط «حفظ ونشر للجميع»
          </span>
        )}
      </div>

      {saveError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2.5 leading-relaxed">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{saveError}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-start gap-2.5 leading-relaxed">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Inner Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-[#F1F6F8] p-1.5 rounded-2xl border border-[#E3EDF0]">
        <button
          type="button"
          onClick={() => setInnerTab('pages')}
          className={`flex-1 min-w-[130px] h-10 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            innerTab === 'pages'
              ? 'bg-[#071A3D] text-white shadow-xs'
              : 'text-[#071A3D] hover:bg-white/70'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>الصفحات ({groupedControls.pages.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setInnerTab('home')}
          className={`flex-1 min-w-[150px] h-10 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            innerTab === 'home'
              ? 'bg-[#071A3D] text-white shadow-xs'
              : 'text-[#071A3D] hover:bg-white/70'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>البطاقات والترتيب</span>
        </button>

        <button
          type="button"
          onClick={() => setInnerTab('features')}
          className={`flex-1 min-w-[140px] h-10 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            innerTab === 'features'
              ? 'bg-[#071A3D] text-white shadow-xs'
              : 'text-[#071A3D] hover:bg-white/70'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>الأزرار والميزات ({groupedControls.features.length})</span>
        </button>
      </div>

      {/* Tab 1: Pages */}
      {innerTab === 'pages' && (
        <div className="space-y-3">
          {/* Locked Admin Panel Guarantee */}
          <div className="rounded-2xl border border-[#BFE5DF] bg-[#EAF7F7] p-3.5 sm:p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 text-right">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#0E6D68]" />
                <span className="text-xs sm:text-sm font-black text-[#071A3D]">
                  لوحة تحكم المشرف (#admin)
                </span>
              </div>
              <p className="text-[11px] text-[#314455] mt-0.5">
                محمية بشكل دائم ولا يمكن إخفاؤها أو تعطيل رابطها أبداً لضمان بقاء التحكم بالإدارة.
              </p>
            </div>
            <span className="flex-shrink-0 inline-flex items-center gap-1 h-8 px-3 rounded-xl bg-white text-[#0E6D68] border border-[#BFE5DF] text-[11px] font-extrabold">
              مفعّل دائماً
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {groupedControls.pages.map(renderToggleRow)}
          </div>
        </div>
      )}

      {/* Tab 2: Home Page Ordering + Cards Visibility */}
      {innerTab === 'home' && (
        <div className="space-y-6">
          {/* Section Order */}
          <div className="rounded-3xl bg-[#F6FAFB] border border-[#E3EDF0] p-4 sm:p-5 space-y-3">
            <div className="text-right">
              <h3 className="text-sm font-black text-[#071A3D]">
                ترتيب أقسام الصفحة الرئيسية (من الأعلى إلى الأسفل)
              </h3>
              <p className="text-[11px] text-[#5C6F7E] mt-0.5">
                استخدم أسهم الأعلى والأسفل لتحديد تسلسل ظهور الأقسام لكل الطلاب.
              </p>
            </div>

            <div className="space-y-2">
              {homeOrder.map((secId, index) => {
                const meta = HOME_SECTION_LABELS[secId];
                return (
                  <div
                    key={secId}
                    className="rounded-2xl bg-white border border-[#E3EDF0] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-[#071A3D] text-white text-xs font-mono font-bold flex items-center justify-center flex-shrink-0">
                        {index + 1}
                      </span>
                      <div className="min-w-0 text-right">
                        <p className="text-xs sm:text-sm font-extrabold text-[#071A3D] truncate">
                          {meta.title}
                        </p>
                        <p className="text-[11px] text-[#5C6F7E] truncate">{meta.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => {
                          setHomeOrder((prev) => moveItem(prev, index, -1));
                          setHasUnsavedChanges(true);
                          setSaveError(null);
                          setSaveSuccess(null);
                        }}
                        aria-label="تحريك للأعلى"
                        className="w-8 h-8 rounded-lg bg-[#F1F6F8] hover:bg-[#DBF2EE] text-[#071A3D] flex items-center justify-center transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === homeOrder.length - 1}
                        onClick={() => {
                          setHomeOrder((prev) => moveItem(prev, index, 1));
                          setHasUnsavedChanges(true);
                          setSaveError(null);
                          setSaveSuccess(null);
                        }}
                        aria-label="تحريك للأسفل"
                        className="w-8 h-8 rounded-lg bg-[#F1F6F8] hover:bg-[#DBF2EE] text-[#071A3D] flex items-center justify-center transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sub-Card Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Featured cards order */}
            <div className="rounded-3xl bg-[#F6FAFB] border border-[#E3EDF0] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-black text-[#071A3D]">
                ترتيب البطاقتين المميّزتين
              </h3>
              {featuredOrder.map((cardId, index) => (
                <div
                  key={cardId}
                  className="rounded-2xl bg-white border border-[#E3EDF0] p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-[#16958E] text-white text-[11px] font-mono font-bold flex items-center justify-center flex-shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-xs font-extrabold text-[#071A3D] truncate">
                      {FEATURED_CARD_LABELS[cardId]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => {
                        setFeaturedOrder((prev) => moveItem(prev, index, -1));
                        setHasUnsavedChanges(true);
                        setSaveError(null);
                        setSaveSuccess(null);
                      }}
                      className="w-7 h-7 rounded-lg bg-[#F1F6F8] hover:bg-[#DBF2EE] text-[#071A3D] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === featuredOrder.length - 1}
                      onClick={() => {
                        setFeaturedOrder((prev) => moveItem(prev, index, 1));
                        setHasUnsavedChanges(true);
                        setSaveError(null);
                        setSaveSuccess(null);
                      }}
                      className="w-7 h-7 rounded-lg bg-[#F1F6F8] hover:bg-[#DBF2EE] text-[#071A3D] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Medium cards order */}
            <div className="rounded-3xl bg-[#F6FAFB] border border-[#E3EDF0] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-black text-[#071A3D]">
                ترتيب البطاقات الثلاث المتوسطة
              </h3>
              {mediumOrder.map((cardId, index) => (
                <div
                  key={cardId}
                  className="rounded-2xl bg-white border border-[#E3EDF0] p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-[#4D3B9E] text-white text-[11px] font-mono font-bold flex items-center justify-center flex-shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-xs font-extrabold text-[#071A3D] truncate">
                      {MEDIUM_CARD_LABELS[cardId]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => {
                        setMediumOrder((prev) => moveItem(prev, index, -1));
                        setHasUnsavedChanges(true);
                        setSaveError(null);
                        setSaveSuccess(null);
                      }}
                      className="w-7 h-7 rounded-lg bg-[#F1F6F8] hover:bg-[#DBF2EE] text-[#071A3D] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === mediumOrder.length - 1}
                      onClick={() => {
                        setMediumOrder((prev) => moveItem(prev, index, 1));
                        setHasUnsavedChanges(true);
                        setSaveError(null);
                        setSaveSuccess(null);
                      }}
                      className="w-7 h-7 rounded-lg bg-[#F1F6F8] hover:bg-[#DBF2EE] text-[#071A3D] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Home Cards Visibility Toggles */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-[#071A3D]">
              إظهار أو إخفاء بطاقات الصفحة الرئيسية
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {groupedControls.homeCards.map(renderToggleRow)}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Global Features & Buttons */}
      {innerTab === 'features' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {groupedControls.features.map(renderToggleRow)}
        </div>
      )}
    </div>
  );
};
