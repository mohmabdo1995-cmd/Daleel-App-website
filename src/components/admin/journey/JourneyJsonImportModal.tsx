import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileJson,
  Info,
  Loader2,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { Modal } from '../../common/Modal';
import { JourneyAcademicYear, JourneyActivityType, JourneySubject } from '../../../types/journey';
import { JourneyImportProgress } from '../../../features/journey/seeds/journeySeedImporter';
import {
  EXISTING_YEAR1_SUBJECT_IDS,
  importJourneyJsonBundle,
  JourneyJsonFileSummary,
  JourneyJsonImportContext,
  JourneyJsonImportResult,
  JourneyJsonRawFile,
  MAX_JSON_FILE_BYTES,
  parseAndValidateJourneyFiles,
} from '../../../features/journey/seeds/journeyJsonImporter';
import sampleJourneyData from '../../../../sample-journey.json';

interface JourneyJsonImportModalProps {
  isOpen: boolean;
  years: JourneyAcademicYear[];
  allSubjects: JourneySubject[];
  defaultYearId?: string;
  defaultSubjectId?: string;
  onClose: () => void;
  onImported: (result: JourneyJsonImportResult) => Promise<void> | void;
}

type InputTab = 'files' | 'paste';
type SubjectMode = 'from_file' | 'existing' | 'new';

const ACTIVITY_TYPE_LABELS_AR: Record<JourneyActivityType, string> = {
  reading: 'قراءة وشرح',
  flashcards: 'بطاقات مراجعة',
  matching: 'مطابقة',
  diagram_label: 'تسمية رسم',
  ordering: 'ترتيب خطوات',
  true_false: 'صح أم خطأ',
  quick_challenge: 'تحدي سريع',
  medical_mcq: 'اختيار من متعدد طبي',
  fill_blank: 'ملء فراغات',
  image_identification: 'التعرف على صورة',
  timed_challenge: 'تحدي مؤقت',
  clinical_case: 'حالة سريرية',
  mistakes_review: 'مراجعة الأخطاء',
  unit_review: 'مراجعة الوحدة',
  legendary_challenge: 'التحدي الأسطوري',
};

const FORMAT_LABELS_AR: Record<JourneyJsonFileSummary['detectedFormat'], string> = {
  hierarchical: 'هرمي (سنة / مادة / وحدات / دروس)',
  bundle: 'حزمة مسطحة',
  lessons_array: 'مصفوفة دروس',
  single_lesson: 'درس مفرد',
  single_part: 'وحدة مفردة',
  single_subject: 'مادة مفردة',
};

const KNOWN_YEAR1_SUBJECT_META: Record<string, { nameAr: string; nameEn: string }> = {
  'subj-anatomy-ankqp': { nameAr: 'التشريح', nameEn: 'Anatomy' },
  'subj-physiology-b5s10': { nameAr: 'الفسيولوجي', nameEn: 'Physiology' },
  'subj-biochemistry-1176r': { nameAr: 'البايوكيمستري', nameEn: 'Biochemistry' },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const JourneyJsonImportModal: React.FC<JourneyJsonImportModalProps> = ({
  isOpen,
  years,
  allSubjects,
  defaultYearId,
  defaultSubjectId,
  onClose,
  onImported,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [inputTab, setInputTab] = useState<InputTab>('files');
  const [uploadedFiles, setUploadedFiles] = useState<Array<JourneyJsonRawFile & { size: number }>>([]);
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [fileReadError, setFileReadError] = useState<string | null>(null);

  // Target Year & Subject controls
  const [selectedYearId, setSelectedYearId] = useState<string>(defaultYearId || '');
  const [subjectMode, setSubjectMode] = useState<SubjectMode>('from_file');
  const [existingSubjectId, setExistingSubjectId] = useState<string>(defaultSubjectId || '');
  const [newSubjectNameAr, setNewSubjectNameAr] = useState('');
  const [newSubjectNameEn, setNewSubjectNameEn] = useState('');
  const [newSubjectDesc, setNewSubjectDesc] = useState('');

  // Import execution state
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<JourneyImportProgress | null>(null);
  const [result, setResult] = useState<JourneyJsonImportResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedYearId(defaultYearId || '');
      setExistingSubjectId(defaultSubjectId || '');
    }
  }, [isOpen, defaultYearId, defaultSubjectId]);

  // Merge loaded subjects with guaranteed known Year 1 subject IDs so they are always selectable
  const availableSubjects = useMemo(() => {
    const map = new Map<string, JourneySubject>();
    for (const s of allSubjects) {
      map.set(s.id, s);
    }
    const nowIso = '';
    for (const knownId of EXISTING_YEAR1_SUBJECT_IDS) {
      if (!map.has(knownId)) {
        const meta = KNOWN_YEAR1_SUBJECT_META[knownId];
        map.set(knownId, {
          id: knownId,
          yearId: 'year-1',
          nameAr: meta.nameAr,
          nameEn: meta.nameEn,
          description: '',
          order: 1,
          status: 'draft',
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      }
    }
    const list = Array.from(map.values());
    if (!selectedYearId) return list;
    return list.filter((s) => s.yearId === selectedYearId);
  }, [allSubjects, selectedYearId]);

  const effectiveRawFiles = useMemo<JourneyJsonRawFile[]>(() => {
    if (inputTab === 'paste') {
      if (!pastedText.trim()) return [];
      return [{ fileName: 'pasted-input.json', rawText: pastedText }];
    }
    return uploadedFiles.map(({ fileName, rawText }) => ({ fileName, rawText }));
  }, [inputTab, uploadedFiles, pastedText]);

  const existingSubjectIds = useMemo(
    () => Array.from(new Set([...allSubjects.map((s) => s.id), ...EXISTING_YEAR1_SUBJECT_IDS])),
    [allSubjects]
  );

  const importContext = useMemo<JourneyJsonImportContext>(() => {
    const ctx: JourneyJsonImportContext = {
      defaultYearId: selectedYearId || undefined,
      existingSubjectIds,
    };
    if (subjectMode === 'existing' && existingSubjectId) {
      ctx.overrideSubjectId = existingSubjectId;
    } else if (subjectMode === 'new') {
      ctx.newSubjectOverride = {
        nameAr: newSubjectNameAr,
        nameEn: newSubjectNameEn,
        description: newSubjectDesc,
      };
    } else if (defaultSubjectId && !selectedYearId) {
      ctx.defaultSubjectId = defaultSubjectId;
    }
    return ctx;
  }, [
    selectedYearId,
    subjectMode,
    existingSubjectId,
    newSubjectNameAr,
    newSubjectNameEn,
    newSubjectDesc,
    defaultSubjectId,
    existingSubjectIds,
  ]);

  const parsedBundle = useMemo(() => {
    if (effectiveRawFiles.length === 0) return null;
    return parseAndValidateJourneyFiles(effectiveRawFiles, importContext);
  }, [effectiveRawFiles, importContext]);

  const errorIssues = useMemo(
    () => (parsedBundle ? parsedBundle.issues.filter((i) => i.level === 'error') : []),
    [parsedBundle]
  );

  const warningIssues = useMemo(
    () => (parsedBundle ? parsedBundle.issues.filter((i) => i.level === 'warning') : []),
    [parsedBundle]
  );

  const hasContentToImport = Boolean(
    parsedBundle &&
      (parsedBundle.subjects.length > 0 ||
        parsedBundle.parts.length > 0 ||
        parsedBundle.lessons.length > 0)
  );

  const canStartImport = Boolean(
    parsedBundle && hasContentToImport && errorIssues.length === 0 && !importing
  );

  const resetAll = () => {
    setUploadedFiles([]);
    setPastedText('');
    setFileReadError(null);
    setProgress(null);
    setResult(null);
    setImporting(false);
    setIsDragging(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    if (importing) return;
    resetAll();
    onClose();
  };

  const handleIncomingFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setFileReadError(null);
    setResult(null);
    const next: Array<JourneyJsonRawFile & { size: number }> = [];
    const readErrors: string[] = [];

    for (const file of Array.from(fileList)) {
      if (file.size > MAX_JSON_FILE_BYTES) {
        readErrors.push(`الملف "${file.name}" يتجاوز الحد الأقصى المسموح (5 MB).`);
        continue;
      }
      if (
        !file.name.toLowerCase().endsWith('.json') &&
        file.type &&
        !file.type.includes('json') &&
        !file.type.includes('text')
      ) {
        readErrors.push(`الملف "${file.name}" يجب أن يكون بصيغة .json.`);
        continue;
      }
      try {
        const text = await file.text();
        next.push({ fileName: file.name, rawText: text, size: file.size });
      } catch {
        readErrors.push(`تعذر قراءة محتوى الملف "${file.name}".`);
      }
    }

    if (readErrors.length > 0) {
      setFileReadError(readErrors.join(' '));
    }

    if (next.length > 0) {
      setUploadedFiles((prev) => {
        const map = new Map(prev.map((f) => [f.fileName, f]));
        for (const item of next) map.set(item.fileName, item);
        return Array.from(map.values());
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadSample = () => {
    const jsonString = JSON.stringify(sampleJourneyData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-journey.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleStartImport = async () => {
    if (!parsedBundle || !canStartImport) return;
    setImporting(true);
    setResult(null);
    setProgress({
      current: 0,
      total: Math.max(
        1,
        parsedBundle.subjects.length + parsedBundle.parts.length + parsedBundle.lessons.length
      ),
      percent: 0,
      phaseLabel: 'جاري التحقق من صلاحيات المشرف وتجهيز الدفعات...',
    });

    try {
      const res = await importJourneyJsonBundle(parsedBundle, {
        onProgress: (p) => setProgress(p),
      });
      setResult(res);
      await onImported(res);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'تعذر إتمام عملية الاستيراد.';
      setResult({
        createdSubjects: 0,
        skippedSubjects: 0,
        failedSubjects: 0,
        createdParts: 0,
        skippedParts: 0,
        failedParts: 0,
        createdLessons: 0,
        skippedLessons: 0,
        failedLessons: 0,
        syncedSubjects: 0,
        totalCreated: 0,
        totalSkipped: 0,
        totalFailed: 1,
        errors: [{ kind: 'year', id: 'import-fatal', label: 'الاستيراد', message }],
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="استيراد JSON — رحلتك في الطب"
      maxWidth="max-w-3xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full" dir="rtl">
          <button
            type="button"
            disabled={importing}
            onClick={handleDownloadSample}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#071A3D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#16958E]" />
            تحميل ملف مثال (sample-journey.json)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={importing}
              onClick={handleClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-xs font-bold text-slate-700 cursor-pointer"
            >
              {result ? 'إغلاق' : 'إلغاء'}
            </button>
            {!result && (
              <button
                type="button"
                disabled={!canStartImport}
                onClick={() => void handleStartImport()}
                className="px-5 py-2 rounded-xl bg-[#16958E] hover:bg-[#127c76] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {importing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    حفظ كمسودات (draft)
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-right" dir="rtl">
        {/* Input mode tabs */}
        <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
          <button
            type="button"
            disabled={importing}
            onClick={() => {
              setInputTab('files');
              setResult(null);
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              inputTab === 'files'
                ? 'bg-white text-[#071A3D] shadow-xs'
                : 'text-slate-600 hover:text-[#071A3D]'
            }`}
          >
            <FileJson className="w-4 h-4 text-[#16958E]" />
            رفع ملف أو عدة ملفات (.json)
          </button>
          <button
            type="button"
            disabled={importing}
            onClick={() => {
              setInputTab('paste');
              setResult(null);
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              inputTab === 'paste'
                ? 'bg-white text-[#071A3D] shadow-xs'
                : 'text-slate-600 hover:text-[#071A3D]'
            }`}
          >
            <ClipboardPaste className="w-4 h-4 text-[#16958E]" />
            لصق نص JSON
          </button>
        </div>

        {/* File Upload OR Paste Area */}
        {inputTab === 'files' ? (
          <div className="space-y-2.5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!importing) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (!importing) void handleIncomingFiles(e.dataTransfer.files);
              }}
              onClick={() => !importing && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-5 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-[#16958E] bg-[#BCEBFF]/25'
                  : 'border-slate-300 bg-slate-50/70 hover:border-[#16958E]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                multiple
                className="hidden"
                onChange={(e) => void handleIncomingFiles(e.target.files)}
              />
              <Upload className="w-7 h-7 mx-auto text-[#16958E] mb-1.5" />
              <p className="text-xs sm:text-sm font-extrabold text-[#071A3D]">
                اضغط لاختيار ملف أو عدة ملفات JSON أو اسحبها وأفلتها هنا
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                الحد الأقصى 5 MB لكل ملف • يدعم البنية الهرمية (schemaVersion 1) وجميع الأنشطة الـ 15
              </p>
            </div>

            {fileReadError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold">
                {fileReadError}
              </div>
            )}

            {uploadedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {uploadedFiles.map((f) => (
                  <div
                    key={f.fileName}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs"
                  >
                    <FileJson className="w-3.5 h-3.5 text-[#16958E] shrink-0" />
                    <span className="font-bold text-[#071A3D]" dir="ltr">
                      {f.fileName}
                    </span>
                    <span className="text-[10px] text-slate-400" dir="ltr">
                      {formatBytes(f.size)}
                    </span>
                    <button
                      type="button"
                      disabled={importing}
                      onClick={() => {
                        setUploadedFiles((prev) => prev.filter((item) => item.fileName !== f.fileName));
                        setResult(null);
                      }}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label={`إزالة ${f.fileName}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-[#071A3D]">ألصق محتوى JSON هنا</label>
              {pastedText && (
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => {
                    setPastedText('');
                    setResult(null);
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  مسح النص
                </button>
              )}
            </div>
            <textarea
              dir="ltr"
              rows={7}
              disabled={importing}
              value={pastedText}
              onChange={(e) => {
                setPastedText(e.target.value);
                setResult(null);
              }}
              placeholder='{"schemaVersion": 1, "year": {"id": "year-1"}, "subject": {"id": "subj-anatomy-ankqp"}, "parts": [...]}'
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-mono text-left text-[#071A3D] focus:border-[#16958E] focus:bg-white outline-none"
            />
          </div>
        )}

        {/* Year & Subject Target Controls */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold text-[#071A3D] mb-1">
                السنة الدراسية المستهدفة
              </label>
              <select
                disabled={importing}
                value={selectedYearId}
                onChange={(e) => {
                  setSelectedYearId(e.target.value);
                  setExistingSubjectId('');
                  setResult(null);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
              >
                <option value="">استخدام السنة المحددة داخل الملف</option>
                {years.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.nameAr} ({y.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-[#071A3D] mb-1">
                تحديد المادة
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white border border-slate-200">
                {(
                  [
                    { id: 'from_file', label: 'من الملف' },
                    { id: 'existing', label: 'مادة موجودة' },
                    { id: 'new', label: 'مادة جديدة' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={importing}
                    onClick={() => {
                      setSubjectMode(opt.id);
                      setResult(null);
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer ${
                      subjectMode === opt.id
                        ? 'bg-[#071A3D] text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {subjectMode === 'existing' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                اختر المادة الموجودة لإضافة الوحدات والدروس بداخلها
              </label>
              <select
                disabled={importing}
                value={existingSubjectId}
                onChange={(e) => {
                  setExistingSubjectId(e.target.value);
                  setResult(null);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#071A3D]"
              >
                <option value="">-- اختر مادة --</option>
                {availableSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameAr} — {s.nameEn} ({s.id})
                  </option>
                ))}
              </select>
            </div>
          )}

          {subjectMode === 'new' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="sm:col-span-2 flex items-center gap-1.5 text-[11px] font-bold text-[#16958E]">
                <Plus className="w-3.5 h-3.5" />
                <span>إنشاء مادة جديدة (مسودة) وإرفاق جميع الوحدات والدروس بها:</span>
              </div>
              <input
                type="text"
                disabled={importing}
                value={newSubjectNameAr}
                onChange={(e) => {
                  setNewSubjectNameAr(e.target.value);
                  setResult(null);
                }}
                placeholder="اسم المادة بالعربية *"
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <input
                type="text"
                dir="ltr"
                disabled={importing}
                value={newSubjectNameEn}
                onChange={(e) => {
                  setNewSubjectNameEn(e.target.value);
                  setResult(null);
                }}
                placeholder="Subject Name (English) *"
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs"
              />
              <input
                type="text"
                disabled={importing}
                value={newSubjectDesc}
                onChange={(e) => setNewSubjectDesc(e.target.value)}
                placeholder="وصف مختصر للمادة (اختياري)"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs"
              />
            </div>
          )}
        </div>

        {/* Safety banner */}
        <div className="p-3 rounded-xl bg-[#BCEBFF]/25 border border-[#16958E]/30 text-[11px] text-[#071A3D] flex items-start gap-2 leading-relaxed">
          <Info className="w-4 h-4 text-[#16958E] shrink-0 mt-0.5" />
          <span>
            جميع المواد والوحدات والدروس تُحفظ بحالة <strong>مسودة (draft)</strong> فقط ولا تُنشر تلقائياً. أي معرّف موجود مسبقاً في قاعدة البيانات يتم <strong>تخطيه تلقائياً دون الكتابة فوقه أو حذفه</strong>.
          </span>
        </div>

        {/* Pre-save Preview */}
        {parsedBundle && (
          <div className="space-y-3 border border-slate-200 rounded-2xl p-3.5 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-extrabold text-[#071A3D]">معاينة قبل الحفظ</h4>
              <span
                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                  errorIssues.length > 0
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {errorIssues.length > 0
                  ? `${errorIssues.length} خطأ يمنع الحفظ`
                  : 'جاهز للاستيراد كمسودات'}
              </span>
            </div>

            {/* Summary counts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-500">المواد</p>
                <p className="text-lg font-extrabold text-[#071A3D]">{parsedBundle.subjects.length}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-500">الوحدات</p>
                <p className="text-lg font-extrabold text-[#071A3D]">{parsedBundle.parts.length}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-500">الدروس</p>
                <p className="text-lg font-extrabold text-[#16958E]">{parsedBundle.lessons.length}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-500">الأنشطة</p>
                <p className="text-lg font-extrabold text-[#16958E]">{parsedBundle.totalActivities}</p>
              </div>
            </div>

            {/* Per-file summary */}
            {parsedBundle.files.length > 0 && (
              <div className="space-y-1.5">
                {parsedBundle.files.map((fs) => (
                  <div
                    key={fs.fileName}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                  >
                    <div className="min-w-0">
                      <span className="font-extrabold text-[#071A3D]" dir="ltr">
                        {fs.fileName}
                      </span>
                      <span className="text-slate-500 mr-2">
                        • {FORMAT_LABELS_AR[fs.detectedFormat]}
                        {fs.schemaVersion !== undefined ? ` (v${fs.schemaVersion})` : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        {fs.partsCount} وحدات
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        {fs.lessonsCount} دروس
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        {fs.activitiesCount} نشاطاً
                      </span>
                      {fs.errorsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          {fs.errorsCount} خطأ
                        </span>
                      )}
                      {fs.warningsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {fs.warningsCount} تحذير
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Activity type chips */}
            {Object.keys(parsedBundle.activityTypeCounts).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.entries(parsedBundle.activityTypeCounts).map(([type, count]) => (
                  <span
                    key={type}
                    className="px-2.5 py-1 rounded-full bg-[#BCEBFF]/35 text-[#071A3D] text-[10px] font-bold"
                  >
                    {ACTIVITY_TYPE_LABELS_AR[type as JourneyActivityType] || type}: {count}
                  </span>
                ))}
              </div>
            )}

            {/* Errors list */}
            {errorIssues.length > 0 && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5 max-h-48 overflow-y-auto">
                <p className="text-xs font-extrabold text-rose-900 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  الأخطاء ({errorIssues.length}) — يجب تصحيحها قبل الحفظ
                </p>
                {errorIssues.map((issue, idx) => (
                  <div
                    key={`${issue.fileName}-${issue.path}-${idx}`}
                    className="text-[11px] text-rose-900 border-t border-rose-200/70 pt-1.5 first:border-t-0 first:pt-0"
                  >
                    <p className="font-bold">
                      <span dir="ltr">{issue.fileName}</span>
                      {issue.lessonTitle ? ` • الدرس: ${issue.lessonTitle}` : ''}
                      {issue.activityTitle ? ` • النشاط: ${issue.activityTitle}` : ''}
                    </p>
                    <p className="text-rose-800 mt-0.5">{issue.message}</p>
                    <p className="text-[10px] text-rose-600 font-mono" dir="ltr">
                      {issue.path}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Warnings list */}
            {warningIssues.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5 max-h-40 overflow-y-auto">
                <p className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  التحذيرات والملاحظات ({warningIssues.length})
                </p>
                {warningIssues.map((issue, idx) => (
                  <div
                    key={`${issue.fileName}-${issue.path}-w-${idx}`}
                    className="text-[11px] text-amber-900 border-t border-amber-200/70 pt-1 first:border-t-0 first:pt-0"
                  >
                    <span className="font-bold" dir="ltr">
                      {issue.fileName}
                    </span>
                    {issue.lessonTitle ? ` • ${issue.lessonTitle}` : ''}
                    {issue.activityTitle ? ` • ${issue.activityTitle}` : ''}: {issue.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Live Progress Bar */}
        {importing && progress && (
          <div className="space-y-2 p-3.5 rounded-xl bg-[#BCEBFF]/20 border border-[#16958E]/30">
            <div className="flex items-center justify-between text-xs font-bold text-[#071A3D]">
              <span className="truncate">{progress.phaseLabel}</span>
              <span>{progress.percent}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-slate-200">
              <div
                className="h-full bg-[#16958E] transition-all duration-200"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-600">
              تمت معالجة {progress.current} من {progress.total} خطوة
            </p>
          </div>
        )}

        {/* Final Import Report */}
        {result && (
          <div
            className={`space-y-3 p-4 rounded-2xl border text-xs ${
              result.totalFailed === 0
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            <div className="flex items-center gap-1.5 font-extrabold text-[#071A3D]">
              {result.totalFailed === 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span>
                {result.totalFailed === 0
                  ? 'اكتمل الاستيراد بنجاح (جميع العناصر الجديدة محفوظة كمسودات)'
                  : 'اكتمل الاستيراد مع وجود أخطاء جزئية — يمكنك إعادة المحاولة بأمان'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-white border border-emerald-200">
                <p className="text-[10px] font-bold text-slate-500">المضاف</p>
                <p className="text-xl font-extrabold text-emerald-700">{result.totalCreated}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                <p className="text-[10px] font-bold text-slate-500">المتخطى (موجود)</p>
                <p className="text-xl font-extrabold text-slate-700">{result.totalSkipped}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-rose-200">
                <p className="text-[10px] font-bold text-slate-500">الفاشل</p>
                <p className="text-xl font-extrabold text-rose-700">{result.totalFailed}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] text-slate-700">
              <div className="p-2 rounded-lg bg-white/80 border border-slate-200/70">
                <p className="font-bold text-[#071A3D]">المواد</p>
                <p>+{result.createdSubjects} | تخطي {result.skippedSubjects} | فشل {result.failedSubjects}</p>
              </div>
              <div className="p-2 rounded-lg bg-white/80 border border-slate-200/70">
                <p className="font-bold text-[#071A3D]">الوحدات</p>
                <p>+{result.createdParts} | تخطي {result.skippedParts} | فشل {result.failedParts}</p>
              </div>
              <div className="p-2 rounded-lg bg-white/80 border border-slate-200/70">
                <p className="font-bold text-[#071A3D]">الدروس</p>
                <p>+{result.createdLessons} | تخطي {result.skippedLessons} | فشل {result.failedLessons}</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-600">
              تمت مزامنة العدادات والمتطلبات لـ <strong>{result.syncedSubjects}</strong> مادة.
            </p>

            {result.errors.length > 0 && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1 max-h-36 overflow-y-auto">
                <p className="font-extrabold">تفاصيل الأخطاء ({result.errors.length}):</p>
                {result.errors.map((e, i) => (
                  <p key={`${e.id}-${i}`} className="text-[11px]">
                    • {e.label} ({e.id}): {e.message}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
