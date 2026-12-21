import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileJson,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { McqMetaIndex } from '../../types';
import { mapFirestoreErrorToArabic } from '../../services/firebase';
import { McqService } from '../../services/mcqService';
import { sortSubjectNames } from '../../features/mcq/mcqEngine';
import { ANATOMY_UPPER_LIMB_SAMPLE_QUESTIONS } from '../../features/mcq/seeds/anatomyUpperLimbSample';
import {
  McqImportValidationResult,
  validateMcqImportPayload,
} from '../../features/mcq/mcqValidation';
import { Modal } from '../common/Modal';

interface McqAdminManagerProps {
  onNotify: (message: string) => void;
}

type ConfirmTarget =
  | { kind: 'subject'; subject: string; questionCount: number }
  | { kind: 'topic'; subject: string; topic: string; questionCount: number };

type RenameTarget =
  | { kind: 'subject'; oldName: string }
  | { kind: 'topic'; subject: string; oldName: string };

export const McqAdminManager: React.FC<McqAdminManagerProps> = ({ onNotify }) => {
  const [meta, setMeta] = useState<McqMetaIndex | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);

  // Add subject / topic inputs
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newTopicInputs, setNewTopicInputs] = useState<Record<string, string>>({});

  // In-page Modals (no alert/confirm/prompt)
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);
  const [renameTarget, setRenameTarget] = useState<RenameTarget | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // JSON Import Tool States
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [rawJsonText, setRawJsonText] = useState<string>('');
  const [overrideSubject, setOverrideSubject] = useState<string>('');
  const [overrideTopic, setOverrideTopic] = useState<string>('');
  const [allowCreateNewContainers, setAllowCreateNewContainers] = useState<boolean>(true);
  const [importPreview, setImportPreview] = useState<McqImportValidationResult | null>(null);
  const [importProgress, setImportProgress] = useState<{ written: number; total: number } | null>(
    null
  );
  const [importBanner, setImportBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadMeta = useCallback(async (forceRefresh = true) => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await McqService.fetchMetaIndex({ forceRefresh });
      setMeta(data);
    } catch (err) {
      setLoadError(mapFirestoreErrorToArabic(err, 'تعذر تحميل فهرس بنك الأسئلة.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMeta(true);
  }, [loadMeta]);

  const subjectNames = useMemo(
    () => (meta?.subjects ? sortSubjectNames(meta.subjects) : []),
    [meta]
  );

  const totalDbQuestions = useMemo(
    () => subjectNames.reduce((sum, name) => sum + (meta?.subjects[name]?.total || 0), 0),
    [meta, subjectNames]
  );

  // Detect any subjects/topics in the preview JSON that don't yet exist in mcq_meta/index
  const missingContainers = useMemo(() => {
    if (!importPreview || !importPreview.accepted.length) {
      return { subjects: [] as string[], topics: [] as Array<{ subject: string; topic: string }> };
    }
    const existingSubjects = meta?.subjects || {};
    const newSubjects = new Set<string>();
    const newTopics = new Map<string, { subject: string; topic: string }>();

    for (const q of importPreview.accepted) {
      const subj = existingSubjects[q.subject];
      if (!subj) {
        newSubjects.add(q.subject);
      } else if (!subj.topics?.[q.topic]) {
        newTopics.set(`${q.subject}::${q.topic}`, { subject: q.subject, topic: q.topic });
      }
    }

    return {
      subjects: Array.from(newSubjects),
      topics: Array.from(newTopics.values()),
    };
  }, [importPreview, meta]);

  // Re-validate when raw JSON or overrides change
  useEffect(() => {
    if (!rawJsonText) {
      setImportPreview(null);
      return;
    }
    setImportPreview(
      validateMcqImportPayload(rawJsonText, {
        overrideSubject,
        overrideTopic,
      })
    );
  }, [overrideSubject, overrideTopic, rawJsonText]);

  const handleFileSelected = async (file: File | null) => {
    setImportBanner(null);
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json')) {
      setSelectedFileName(file.name);
      setRawJsonText('');
      setImportPreview(null);
      setImportBanner({
        type: 'error',
        message: 'يرجى اختيار ملف بصيغة .json فقط.',
      });
      return;
    }
    try {
      const text = await file.text();
      setSelectedFileName(file.name);
      setOverrideSubject('');
      setOverrideTopic('');
      setRawJsonText(text);
    } catch {
      setImportBanner({
        type: 'error',
        message: 'تعذرت قراءة الملف المختار.',
      });
    }
  };

  const handleConfirmImport = async () => {
    if (!importPreview || importPreview.accepted.length === 0) return;
    const hasMissing =
      missingContainers.subjects.length > 0 || missingContainers.topics.length > 0;
    if (hasMissing && !allowCreateNewContainers) {
      setImportBanner({
        type: 'error',
        message:
          'الملف يحتوي على مواد أو أجزاء جديدة غير مسجلة. فعّل خيار إنشاء المواد/الأجزاء تلقائياً أو أنشئها أولاً.',
      });
      return;
    }

    setIsBusy(true);
    setImportBanner(null);
    setImportProgress({ written: 0, total: importPreview.accepted.length });
    try {
      const updatedMeta = await McqService.importQuestionsBatch(
        importPreview.accepted,
        (written, total) => setImportProgress({ written, total })
      );
      setMeta(updatedMeta);
      const count = importPreview.accepted.length;
      const msg = `تم استيراد/تحديث ${count} سؤالاً بنجاح وإعادة بناء الفهرس (mcq_meta/index).`;
      setImportBanner({ type: 'success', message: msg });
      onNotify(msg);
      setRawJsonText('');
      setSelectedFileName('');
      setImportPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      const msg = mapFirestoreErrorToArabic(err, 'تعذر استيراد الأسئلة إلى قاعدة البيانات.');
      setImportBanner({ type: 'error', message: msg });
      onNotify(msg);
    } finally {
      setIsBusy(false);
      setImportProgress(null);
    }
  };

  const handleSeedSubjects = async () => {
    setIsBusy(true);
    try {
      const updated = await McqService.seedInitialSubjects();
      setMeta(updated);
      onNotify('تمت تهيئة المواد الطبية الـ 11 الأساسية بنجاح.');
    } catch (err) {
      onNotify(mapFirestoreErrorToArabic(err, 'تعذرت تهيئة المواد الأساسية.'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSeedAnatomyUpperLimbSample = async () => {
    setIsBusy(true);
    setImportBanner(null);
    setImportProgress({ written: 0, total: ANATOMY_UPPER_LIMB_SAMPLE_QUESTIONS.length });
    try {
      const updated = await McqService.importQuestionsBatch(
        ANATOMY_UPPER_LIMB_SAMPLE_QUESTIONS,
        (written, total) => setImportProgress({ written, total })
      );
      setMeta(updated);
      setExpandedSubject('Anatomy');
      const msg = 'تمت إضافة مادة Anatomy وجزء Upper Limb مع 20 سؤالاً تجريبياً (5 سهلة، 5 متوسطة، 10 صعبة) وتحديث الفهرس بنجاح.';
      setImportBanner({ type: 'success', message: msg });
      onNotify(msg);
    } catch (err) {
      const msg = mapFirestoreErrorToArabic(
        err,
        'تعذرت إضافة الأسئلة التجريبية. تأكد من تسجيل الدخول بحساب المشرف المصرح به.'
      );
      setImportBanner({ type: 'error', message: msg });
      onNotify(msg);
    } finally {
      setIsBusy(false);
      setImportProgress(null);
    }
  };

  const handleRebuildMeta = async () => {
    setIsBusy(true);
    try {
      const updated = await McqService.rebuildAndSaveMetaIndex();
      setMeta(updated);
      onNotify('تمت إعادة بناء فهرس mcq_meta/index من قاعدة البيانات بنجاح.');
    } catch (err) {
      onNotify(mapFirestoreErrorToArabic(err, 'تعذرت إعادة بناء الفهرس.'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddSubject = async () => {
    const clean = newSubjectName.trim();
    if (!clean) return;
    setIsBusy(true);
    try {
      const updated = await McqService.addSubject(clean);
      setMeta(updated);
      setNewSubjectName('');
      setExpandedSubject(clean);
      onNotify(`تمت إضافة مادة "${clean}" بنجاح.`);
    } catch (err) {
      onNotify(mapFirestoreErrorToArabic(err, 'تعذرت إضافة المادة.'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleSubjectActive = async (name: string, currentActive: boolean) => {
    setIsBusy(true);
    try {
      const updated = await McqService.setSubjectActive(name, !currentActive);
      setMeta(updated);
      onNotify(!currentActive ? `تم تفعيل مادة "${name}".` : `تم إخفاء مادة "${name}" مؤقتاً.`);
    } catch (err) {
      onNotify(mapFirestoreErrorToArabic(err, 'تعذر تحديث حالة المادة.'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddTopic = async (subject: string) => {
    const cleanTopic = (newTopicInputs[subject] || '').trim();
    if (!cleanTopic) return;
    setIsBusy(true);
    try {
      const updated = await McqService.addTopic(subject, cleanTopic);
      setMeta(updated);
      setNewTopicInputs((prev) => ({ ...prev, [subject]: '' }));
      onNotify(`تمت إضافة الجزء "${cleanTopic}" داخل مادة "${subject}".`);
    } catch (err) {
      onNotify(mapFirestoreErrorToArabic(err, 'تعذرت إضافة الجزء.'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmRename = async () => {
    if (!renameTarget) return;
    const cleanNew = renameValue.trim();
    if (!cleanNew || cleanNew === renameTarget.oldName) {
      setRenameTarget(null);
      return;
    }

    setIsBusy(true);
    try {
      if (renameTarget.kind === 'subject') {
        const updated = await McqService.renameSubject(renameTarget.oldName, cleanNew);
        setMeta(updated);
        if (expandedSubject === renameTarget.oldName) setExpandedSubject(cleanNew);
        onNotify(`تمت إعادة تسمية المادة إلى "${cleanNew}".`);
      } else {
        const updated = await McqService.renameTopic(
          renameTarget.subject,
          renameTarget.oldName,
          cleanNew
        );
        setMeta(updated);
        onNotify(`تمت إعادة تسمية الجزء إلى "${cleanNew}".`);
      }
      setRenameTarget(null);
      setRenameValue('');
    } catch (err) {
      onNotify(mapFirestoreErrorToArabic(err, 'تعذرت إعادة التسمية.'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setIsBusy(true);
    try {
      if (confirmTarget.kind === 'subject') {
        const res = await McqService.deleteSubject(confirmTarget.subject);
        setMeta(res.meta);
        if (expandedSubject === confirmTarget.subject) setExpandedSubject(null);
        onNotify(
          `تم حذف مادة "${confirmTarget.subject}" و(${res.deletedQuestions}) سؤال مرتبط بها.`
        );
      } else {
        const res = await McqService.deleteTopic(confirmTarget.subject, confirmTarget.topic);
        setMeta(res.meta);
        onNotify(
          `تم حذف الجزء "${confirmTarget.topic}" و(${res.deletedQuestions}) سؤال مرتبط به.`
        );
      }
      setConfirmTarget(null);
    } catch (err) {
      onNotify(mapFirestoreErrorToArabic(err, 'تعذر الحذف من قاعدة البيانات.'));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-l from-[#071A3D] to-[#16958E] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[#BCEBFF] text-xs font-bold">
            <ClipboardCheck className="w-4 h-4" />
            <span>MCQ Question Bank Management</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold font-tajawal">
            إدارة بنك الأسئلة التفاعلي (MCQ)
          </h2>
          <p className="text-xs sm:text-sm text-[#BCEBFF] max-w-2xl">
            استيراد ملفات الأسئلة بصيغة JSON، إدارة المواد والأجزاء ديناميكياً، وحذف الأجزاء أو إعادة بناء فهرس <span className="font-mono">mcq_meta/index</span> بأمان.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          <div className="px-4 py-2 rounded-2xl bg-white/15 backdrop-blur-sm text-center">
            <div className="text-lg font-extrabold font-mono tabular-nums">{totalDbQuestions}</div>
            <div className="text-[10px] text-[#BCEBFF] font-bold">إجمالي الأسئلة</div>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-white/15 backdrop-blur-sm text-center">
            <div className="text-lg font-extrabold font-mono tabular-nums">{subjectNames.length}</div>
            <div className="text-[10px] text-[#BCEBFF] font-bold">المواد</div>
          </div>
        </div>
      </div>

      {/* Quick Utility Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleSeedSubjects}
          disabled={isBusy}
          className="min-h-[44px] px-4 rounded-xl bg-[#071A3D] hover:bg-[#16958E] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>تهيئة المواد الـ 11 الأساسية</span>
        </button>

        <button
          type="button"
          onClick={handleRebuildMeta}
          disabled={isBusy}
          className="min-h-[44px] px-4 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          {isBusy ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Database className="w-4 h-4" />
          )}
          <span>إعادة بناء mcq_meta/index</span>
        </button>

        <button
          type="button"
          onClick={handleSeedAnatomyUpperLimbSample}
          disabled={isBusy}
          className="min-h-[44px] px-4 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
        >
          {isBusy ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ClipboardCheck className="w-4 h-4" />
          )}
          <span>إضافة تجريبية: Anatomy – Upper Limb (20 سؤالاً)</span>
        </button>

        <a
          href="/assets/mcq/anatomy_upper_limb_20_sample.json"
          download="anatomy_upper_limb_20_sample.json"
          className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4 text-[#16958E]" />
          <span>تحميل ملف JSON التجريبي</span>
        </a>

        <button
          type="button"
          onClick={() => void loadMeta(true)}
          disabled={loading || isBusy}
          className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* JSON IMPORT TOOL */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#16958E]/15 text-[#16958E] flex items-center justify-center">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                أداة استيراد الأسئلة (JSON)
              </h3>
              <p className="text-xs text-slate-500">
                تُكتب الأسئلة بدفعات (بحد أقصى 500 سؤال في الدفعة) باستخدام معرّف السؤال لمنع التكرار.
              </p>
            </div>
          </div>

          <label className="min-h-[44px] px-4 rounded-xl bg-[#16958E] hover:bg-[#127d77] text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{selectedFileName ? 'اختيار ملف آخر' : 'اختيار ملف JSON'}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => void handleFileSelected(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        {selectedFileName && (
          <div className="text-xs font-bold text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <span dir="ltr" className="truncate font-mono">{selectedFileName}</span>
            <button
              type="button"
              onClick={() => {
                setSelectedFileName('');
                setRawJsonText('');
                setImportPreview(null);
                setImportBanner(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="text-rose-600 hover:underline cursor-pointer flex-shrink-0"
            >
              إزالة
            </button>
          </div>
        )}

        {importBanner && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-bold flex items-start gap-2 ${
              importBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {importBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            )}
            <span>{importBanner.message}</span>
          </div>
        )}

        {/* File-level validation error */}
        {importPreview?.fileErrorAr && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{importPreview.fileErrorAr}</span>
          </div>
        )}

        {/* Optional Subject/Topic Override & Preview */}
        {importPreview && !importPreview.fileErrorAr && (
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  المادة (اختياري للاستبدال اليدوي):
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={overrideSubject}
                  onChange={(e) => setOverrideSubject(e.target.value)}
                  placeholder={importPreview.meta?.subject || 'مثال: Anatomy'}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  الجزء / الموضوع (اختياري للاستبدال اليدوي):
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={overrideTopic}
                  onChange={(e) => setOverrideTopic(e.target.value)}
                  placeholder={importPreview.meta?.topic || 'مثال: Upper Limb'}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
              </div>
            </div>

            {importPreview.meta?.answerIndexBase === 1 && (
              <div className="px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold">
                تم اكتشاف <span className="font-mono">answer_index_base: 1</span> — سيتم تحويل الإجابات تلقائياً إلى نظام 0–3 عند الحفظ.
              </div>
            )}

            {/* Preview Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200">
                <div className="text-lg font-extrabold font-mono text-slate-900">
                  {importPreview.counts.total}
                </div>
                <div className="text-[10px] font-bold text-slate-600">الإجمالي</div>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-lg font-extrabold font-mono text-emerald-700">
                  {importPreview.counts.accepted}
                </div>
                <div className="text-[10px] font-bold text-emerald-800">مقبول</div>
              </div>
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
                <div className="text-lg font-extrabold font-mono text-rose-700">
                  {importPreview.counts.rejected}
                </div>
                <div className="text-[10px] font-bold text-rose-800">مرفوض</div>
              </div>
              <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200">
                <div className="text-lg font-extrabold font-mono text-teal-700">
                  {importPreview.counts.easy}
                </div>
                <div className="text-[10px] font-bold text-teal-800">سهل</div>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                <div className="text-lg font-extrabold font-mono text-amber-700">
                  {importPreview.counts.medium}
                </div>
                <div className="text-[10px] font-bold text-amber-800">متوسط</div>
              </div>
              <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200">
                <div className="text-lg font-extrabold font-mono text-purple-700">
                  {importPreview.counts.hard}
                </div>
                <div className="text-[10px] font-bold text-purple-800">صعب</div>
              </div>
            </div>

            {/* Missing subject/topic notice */}
            {(missingContainers.subjects.length > 0 || missingContainers.topics.length > 0) && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs text-amber-900">
                <p className="font-extrabold">
                  سيتم إنشاء مواد أو أجزاء جديدة غير موجودة حالياً:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {missingContainers.subjects.map((s) => (
                    <span
                      key={s}
                      dir="auto"
                      className="px-2 py-0.5 rounded-md bg-white border border-amber-300 font-bold"
                    >
                      مادة: {s}
                    </span>
                  ))}
                  {missingContainers.topics.map((t) => (
                    <span
                      key={`${t.subject}-${t.topic}`}
                      dir="auto"
                      className="px-2 py-0.5 rounded-md bg-white border border-amber-300 font-bold"
                    >
                      {t.subject} / {t.topic}
                    </span>
                  ))}
                </div>
                <label className="flex items-center gap-2 pt-1 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={allowCreateNewContainers}
                    onChange={(e) => setAllowCreateNewContainers(e.target.checked)}
                    className="rounded text-[#16958E]"
                  />
                  <span>أوافق على إنشاء المواد والأجزاء الجديدة تلقائياً أثناء الاستيراد</span>
                </label>
              </div>
            )}

            {/* Rejected Items Details */}
            {importPreview.rejected.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <h4 className="text-xs font-extrabold text-rose-800">
                  الأسئلة المرفوضة ({importPreview.rejected.length}):
                </h4>
                <div className="max-h-48 overflow-y-auto space-y-1.5 pl-1">
                  {importPreview.rejected.map((rej, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-white border border-rose-200 text-xs text-rose-900"
                    >
                      <span className="font-extrabold">سؤال رقم {rej.index}</span>
                      {rej.id && (
                        <span dir="ltr" className="font-mono text-rose-700 mx-1.5">
                          ({rej.id})
                        </span>
                      )}
                      <span>— {rej.reasonAr}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress bar */}
            {importProgress && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-[#16958E]">
                  <span>جاري حفظ الأسئلة في قاعدة البيانات...</span>
                  <span className="font-mono">
                    {importProgress.written} / {importProgress.total}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#16958E] transition-all"
                    style={{
                      width: `${Math.round(
                        (importProgress.written / Math.max(1, importProgress.total)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleConfirmImport}
                disabled={isBusy || importPreview.accepted.length === 0}
                className="min-h-[48px] px-6 rounded-2xl bg-[#071A3D] hover:bg-[#16958E] disabled:opacity-45 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>تأكيد استيراد {importPreview.accepted.length} سؤال</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SUBJECTS & TOPICS MANAGER */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#071A3D]/10 text-[#071A3D] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                المواد والأجزاء ({subjectNames.length})
              </h3>
              <p className="text-xs text-slate-500">
                أضف أو أعد تسمية أو فعّل/عطّل أو احذف أي مادة أو جزء ديناميكياً دون تعديل الكود.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              dir="auto"
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleAddSubject();
                }
              }}
              placeholder="اسم مادة جديدة..."
              className="min-h-[42px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold w-44 sm:w-52"
            />
            <button
              type="button"
              onClick={() => void handleAddSubject()}
              disabled={isBusy || !newSubjectName.trim()}
              className="min-h-[42px] px-4 rounded-xl bg-[#071A3D] hover:bg-[#16958E] disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة</span>
            </button>
          </div>
        </div>

        {loadError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
            {loadError}
          </div>
        )}

        {loading ? (
          <div className="p-6 text-center text-xs font-bold text-slate-500">
            جاري تحميل فهرس بنك الأسئلة...
          </div>
        ) : subjectNames.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-2">
            <p className="text-xs font-bold text-slate-600">
              لا توجد مواد مضافة في بنك الأسئلة بعد.
            </p>
            <p className="text-[11px] text-slate-500">
              يمكنك الضغط على «تهيئة المواد الـ 11 الأساسية» أو استيراد ملف JSON مباشرةً.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {subjectNames.map((subjectName) => {
              const sMeta = meta!.subjects[subjectName];
              const isActive = sMeta.active !== false;
              const isExpanded = expandedSubject === subjectName;
              const topicEntries = (
                Object.entries(sMeta.topics || {}) as Array<[string, NonNullable<typeof sMeta.topics>[string]]>
              ).sort(([a], [b]) => a.localeCompare(b));

              return (
                <div
                  key={subjectName}
                  className={`rounded-2xl border overflow-hidden ${
                    isActive
                      ? 'border-slate-200 bg-slate-50/60'
                      : 'border-amber-200 bg-amber-50/40'
                  }`}
                >
                  <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedSubject(isExpanded ? null : subjectName)}
                      className="flex items-center gap-2.5 text-right min-w-0 flex-1 cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span dir="auto" className="text-sm font-extrabold text-slate-900">
                            {subjectName}
                          </span>
                          {!isActive && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-bold">
                              مخفية
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-slate-500">
                          {sMeta.total || 0} سؤال • {topicEntries.length} أجزاء
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleSubjectActive(subjectName, isActive)}
                        disabled={isBusy}
                        title={isActive ? 'إخفاء المادة عن الطلاب' : 'تفعيل المادة للطلاب'}
                        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        {isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRenameTarget({ kind: 'subject', oldName: subjectName });
                          setRenameValue(subjectName);
                        }}
                        disabled={isBusy}
                        title="إعادة تسمية المادة"
                        className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setConfirmTarget({
                            kind: 'subject',
                            subject: subjectName,
                            questionCount: sMeta.total || 0,
                          })
                        }
                        disabled={isBusy}
                        title="حذف المادة وجميع أسئلتها"
                        className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Topics Area */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-slate-200/80 bg-white space-y-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          dir="auto"
                          value={newTopicInputs[subjectName] || ''}
                          onChange={(e) =>
                            setNewTopicInputs((prev) => ({
                              ...prev,
                              [subjectName]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleAddTopic(subjectName);
                            }
                          }}
                          placeholder="إضافة جزء/موضوع جديد (مثال: Upper Limb)..."
                          className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => void handleAddTopic(subjectName)}
                          disabled={isBusy || !(newTopicInputs[subjectName] || '').trim()}
                          className="min-h-[40px] px-3.5 rounded-xl bg-[#16958E] hover:bg-[#127d77] disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>إضافة جزء</span>
                        </button>
                      </div>

                      {topicEntries.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-2">
                          لا توجد أجزاء داخل هذه المادة بعد.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {topicEntries.map(([topicName, tMeta]) => (
                            <div
                              key={topicName}
                              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div className="min-w-0 space-y-1">
                                <div dir="auto" className="text-xs font-extrabold text-slate-800">
                                  {topicName}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                                  <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                                    الإجمالي: {tMeta.total || 0}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                    سهل: {tMeta.easy || 0}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                                    متوسط: {tMeta.medium || 0}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                                    صعب: {tMeta.hard || 0}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenameTarget({
                                      kind: 'topic',
                                      subject: subjectName,
                                      oldName: topicName,
                                    });
                                    setRenameValue(topicName);
                                  }}
                                  disabled={isBusy}
                                  title="إعادة تسمية الجزء"
                                  className="p-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmTarget({
                                      kind: 'topic',
                                      subject: subjectName,
                                      topic: topicName,
                                      questionCount: tMeta.total || 0,
                                    })
                                  }
                                  disabled={isBusy}
                                  title="حذف الجزء وجميع أسئلته"
                                  className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rename Modal */}
      <Modal
        isOpen={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        maxWidth="md"
        title={
          renameTarget?.kind === 'subject' ? 'إعادة تسمية المادة' : 'إعادة تسمية الجزء/الموضوع'
        }
        icon={<Edit3 className="w-5 h-5 text-blue-600" />}
        footer={
          <>
            <button
              type="button"
              onClick={() => setRenameTarget(null)}
              className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => void handleConfirmRename()}
              disabled={isBusy || !renameValue.trim()}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              {isBusy ? 'جاري التحديث...' : 'حفظ الاسم الجديد'}
            </button>
          </>
        }
      >
        <div className="space-y-2">
          <p className="text-xs text-slate-600">
            سيتم تحديث الاسم في الفهرس وجميع الأسئلة المرتبطة تلقائياً.
          </p>
          <input
            type="text"
            dir="auto"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold"
          />
        </div>
      </Modal>

      {/* Delete Subject / Topic Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        maxWidth="md"
        title={confirmTarget?.kind === 'subject' ? 'تأكيد حذف المادة' : 'تأكيد حذف الجزء'}
        icon={<Trash2 className="w-5 h-5 text-rose-600" />}
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmTarget(null)}
              className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => void handleConfirmDelete()}
              disabled={isBusy}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              {isBusy ? 'جاري الحذف...' : 'تأكيد الحذف النهائي'}
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-700 leading-relaxed font-semibold">
          {confirmTarget?.kind === 'subject'
            ? `سيتم حذف مادة "${confirmTarget.subject}" وجميع الأجزاء والأسئلة المرتبطة بها نهائياً (${confirmTarget.questionCount} سؤال). هل أنت متأكد؟`
            : confirmTarget?.kind === 'topic'
            ? `سيتم حذف الجزء "${confirmTarget.topic}" من مادة "${confirmTarget.subject}" مع حذف جميع الأسئلة المرتبطة به نهائياً (${confirmTarget.questionCount} سؤال) وتحديث الفهرس تلقائياً. هل أنت متأكد؟`
            : ''}
        </p>
      </Modal>
    </div>
  );
};
