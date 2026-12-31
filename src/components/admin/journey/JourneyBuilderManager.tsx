import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  Edit3,
  Eye,
  FileJson,
  GraduationCap,
  Layers,
  Plus,
  RefreshCw,
  Trash2,
  Trophy,
  Upload,
  Zap,
} from 'lucide-react';
import { Modal } from '../../common/Modal';
import {
  JourneyAcademicYear,
  JourneyAdminSummaryStats,
  JourneyLesson,
  JourneyPart,
  JourneyPublishStatus,
  JourneySubject,
} from '../../../types/journey';
import { JourneyService, mapJourneyErrorAr } from '../../../services/journeyService';
import { processCoverImageFile } from '../../../services/imageProcessor';
import { JourneyLessonEditorModal } from './JourneyLessonEditorModal';
import { JourneyJsonImportModal } from './JourneyJsonImportModal';
import {
  getJourneySeedSummary,
  importAllJourneySeedsAsDraft,
  JourneyImportProgress,
  JourneyImportResult,
} from '../../../features/journey/seeds/journeySeedImporter';

interface ConfirmDeleteState {
  kind: 'subject' | 'part' | 'lesson';
  id: string;
  subjectId: string;
  label: string;
}

export const JourneyBuilderManager: React.FC = () => {
  const [years, setYears] = useState<JourneyAcademicYear[]>([]);
  const [selectedYearId, setSelectedYearId] = useState<string>('');
  const [subjects, setSubjects] = useState<JourneySubject[]>([]);
  const [allSubjects, setAllSubjects] = useState<JourneySubject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<JourneySubject | null>(null);
  const [parts, setParts] = useState<JourneyPart[]>([]);
  const [lessons, setLessons] = useState<JourneyLesson[]>([]);
  const [summaryStats, setSummaryStats] = useState<JourneyAdminSummaryStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Subject Modal
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Partial<JourneySubject> | null>(null);
  const [subjUploading, setSubjUploading] = useState(false);

  // Part Modal
  const [partModalOpen, setPartModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<Partial<JourneyPart> | null>(null);

  // Lesson Modal
  const [lessonModalState, setLessonModalState] = useState<
    (Partial<JourneyLesson> & { yearId: string; subjectId: string; partId: string }) | null
  >(null);

  // Delete Confirm Modal
  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState | null>(null);

  // Academic Curriculum Draft Batch Importer Modal
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [jsonImportModalOpen, setJsonImportModalOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<JourneyImportProgress | null>(null);
  const [importResult, setImportResult] = useState<JourneyImportResult | null>(null);
  const seedSummary = getJourneySeedSummary();

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  const loadYearsAndStats = useCallback(async () => {
    setLoading(true);
    try {
      const [yList, stats, allSubjs] = await Promise.all([
        JourneyService.fetchAcademicYears({ includeDrafts: true, forceRefresh: true }),
        JourneyService.fetchAdminSummaryStats(),
        JourneyService.fetchAllSubjectsAdmin(true),
      ]);
      setYears(yList);
      setSummaryStats(stats);
      setAllSubjects(allSubjs);
      if (yList.length > 0) {
        setSelectedYearId((prev) => (prev && yList.some((y) => y.id === prev) ? prev : yList[0].id));
      }
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر تحميل بيانات منشئ الرحلة.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadYearsAndStats();
  }, [loadYearsAndStats]);

  const loadSubjects = useCallback(async (yearId: string) => {
    if (!yearId) {
      setSubjects([]);
      return;
    }
    try {
      const list = await JourneyService.fetchSubjectsByYear(yearId, {
        includeDrafts: true,
        forceRefresh: true,
      });
      setSubjects(list);
      setSelectedSubject((prev) => (prev ? list.find((s) => s.id === prev.id) || null : null));
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر تحميل مواد هذه السنة.'));
    }
  }, []);

  useEffect(() => {
    void loadSubjects(selectedYearId);
  }, [selectedYearId, loadSubjects]);

  const loadSubjectDetails = useCallback(async (subjectId: string) => {
    try {
      const bundle = await JourneyService.fetchSubjectBundle(subjectId, {
        includeDrafts: true,
        forceRefresh: true,
      });
      setParts(bundle.parts);
      setLessons(bundle.lessons);
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر تحميل الوحدات والدروس.'));
    }
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      void loadSubjectDetails(selectedSubject.id);
    } else {
      setParts([]);
      setLessons([]);
    }
  }, [selectedSubject, loadSubjectDetails]);

  const handleInitSixYears = async () => {
    setBusy(true);
    try {
      await JourneyService.initializeSixAcademicYears('published');
      await loadYearsAndStats();
      notify('ok', 'تم تهيئة السنوات الدراسية الـ 6 بنجاح (بدون محتوى طبي مختلق).');
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر تهيئة السنوات الدراسية.'));
    } finally {
      setBusy(false);
    }
  };

  const handleRunCurriculumImport = async () => {
    setImporting(true);
    setBusy(true);
    setImportResult(null);
    setImportProgress({
      current: 0,
      total: 1,
      percent: 0,
      phaseLabel: 'جاري تجهيز دفعات المنهج الأكاديمي...',
    });
    try {
      const res = await importAllJourneySeedsAsDraft((progress) => {
        setImportProgress(progress);
      });
      setImportResult(res);
      await loadYearsAndStats();
      if (selectedYearId) {
        await loadSubjects(selectedYearId);
      }
      if (selectedSubject) {
        await loadSubjectDetails(selectedSubject.id);
      }
      if (res.errors.length === 0) {
        notify(
          'ok',
          `تم استيراد ${res.createdSubjects} مادة و${res.createdParts} وحدة و${res.createdLessons} درساً كمسودات (وتخطي ${res.skippedSubjects + res.skippedParts + res.skippedLessons} عنصراً موجوداً مسبقاً).`
        );
      } else {
        notify('err', `اكتمل الاستيراد مع ${res.errors.length} ملاحظات/أخطاء. راجع الملخص.`);
      }
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر استيراد المنهج الأكاديمي.'));
    } finally {
      setImporting(false);
      setBusy(false);
    }
  };

  const handleSaveSubject = async () => {
    if (!editingSubject || !selectedYearId || !editingSubject.nameAr?.trim() || !editingSubject.nameEn?.trim()) {
      notify('err', 'يرجى إدخال اسم المادة بالعربية والإنجليزية.');
      return;
    }
    setBusy(true);
    try {
      const saved = await JourneyService.saveSubject({
        ...editingSubject,
        yearId: selectedYearId,
        nameAr: editingSubject.nameAr.trim(),
        nameEn: editingSubject.nameEn.trim(),
        order: editingSubject.order ?? subjects.length + 1,
      });
      setSubjectModalOpen(false);
      setEditingSubject(null);
      await loadSubjects(selectedYearId);
      setSelectedSubject(saved);
      setSummaryStats(await JourneyService.fetchAdminSummaryStats());
      notify('ok', 'تم حفظ المادة بنجاح.');
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر حفظ المادة.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSavePart = async () => {
    if (!editingPart || !selectedSubject || !editingPart.titleAr?.trim()) {
      notify('err', 'يرجى إدخال عنوان الوحدة بالعربية.');
      return;
    }
    setBusy(true);
    try {
      await JourneyService.savePart({
        ...editingPart,
        yearId: selectedSubject.yearId,
        subjectId: selectedSubject.id,
        titleAr: editingPart.titleAr.trim(),
        order: editingPart.order ?? parts.length + 1,
      });
      setPartModalOpen(false);
      setEditingPart(null);
      await loadSubjectDetails(selectedSubject.id);
      await loadSubjects(selectedYearId);
      notify('ok', 'تم حفظ الوحدة بنجاح.');
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر حفظ الوحدة.'));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSubjectStatus = async (subj: JourneySubject) => {
    setBusy(true);
    try {
      const nextStatus: JourneyPublishStatus = subj.status === 'published' ? 'draft' : 'published';
      await JourneyService.saveSubject({ ...subj, status: nextStatus });
      await loadSubjects(selectedYearId);
      setSummaryStats(await JourneyService.fetchAdminSummaryStats());
      notify('ok', nextStatus === 'published' ? 'تم نشر المادة للطلاب.' : 'تم تحويل المادة لمسودة.');
    } catch (err) {
      notify('err', mapJourneyErrorAr(err));
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePartStatus = async (part: JourneyPart) => {
    if (!selectedSubject) return;
    setBusy(true);
    try {
      const nextStatus: JourneyPublishStatus = part.status === 'published' ? 'draft' : 'published';
      await JourneyService.savePart({ ...part, status: nextStatus });
      await loadSubjectDetails(selectedSubject.id);
      await loadSubjects(selectedYearId);
      notify('ok', nextStatus === 'published' ? 'تم نشر الوحدة.' : 'تم تحويل الوحدة لمسودة.');
    } catch (err) {
      notify('err', mapJourneyErrorAr(err));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleLessonStatus = async (lesson: JourneyLesson) => {
    if (!selectedSubject) return;
    setBusy(true);
    try {
      const nextStatus: JourneyPublishStatus = lesson.status === 'published' ? 'draft' : 'published';
      await JourneyService.saveLesson({ ...lesson, status: nextStatus });
      await loadSubjectDetails(selectedSubject.id);
      await loadSubjects(selectedYearId);
      setSummaryStats(await JourneyService.fetchAdminSummaryStats());
      notify('ok', nextStatus === 'published' ? 'تم نشر الدرس للطلاب.' : 'تم إخفاء الدرس كمسودة.');
    } catch (err) {
      notify('err', mapJourneyErrorAr(err));
    } finally {
      setBusy(false);
    }
  };

  const handleMovePart = async (idx: number, dir: -1 | 1) => {
    if (!selectedSubject) return;
    const target = idx + dir;
    if (target < 0 || target >= parts.length) return;
    const ordered = [...parts];
    [ordered[idx], ordered[target]] = [ordered[target], ordered[idx]];
    setBusy(true);
    try {
      await JourneyService.reorderParts(selectedSubject.id, ordered);
      await loadSubjectDetails(selectedSubject.id);
    } catch (err) {
      notify('err', mapJourneyErrorAr(err));
    } finally {
      setBusy(false);
    }
  };

  const handleMoveLesson = async (partId: string, lessonIdx: number, dir: -1 | 1) => {
    if (!selectedSubject) return;
    const partLessons = lessons
      .filter((l) => l.partId === partId)
      .sort((a, b) => a.order - b.order);
    const target = lessonIdx + dir;
    if (target < 0 || target >= partLessons.length) return;
    const ordered = [...partLessons];
    [ordered[lessonIdx], ordered[target]] = [ordered[target], ordered[lessonIdx]];
    setBusy(true);
    try {
      await JourneyService.reorderLessons(selectedSubject.id, ordered);
      await loadSubjectDetails(selectedSubject.id);
    } catch (err) {
      notify('err', mapJourneyErrorAr(err));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      if (confirmDelete.kind === 'subject') {
        await JourneyService.deleteSubject(confirmDelete.id);
        if (selectedSubject?.id === confirmDelete.id) setSelectedSubject(null);
        await loadSubjects(selectedYearId);
      } else if (confirmDelete.kind === 'part') {
        await JourneyService.deletePart(confirmDelete.subjectId, confirmDelete.id);
        await loadSubjectDetails(confirmDelete.subjectId);
        await loadSubjects(selectedYearId);
      } else {
        await JourneyService.deleteLesson(confirmDelete.subjectId, confirmDelete.id);
        await loadSubjectDetails(confirmDelete.subjectId);
        await loadSubjects(selectedYearId);
      }
      setSummaryStats(await JourneyService.fetchAdminSummaryStats());
      notify('ok', 'تم الحذف بنجاح وتحديث الترتيب والمتطلبات.');
    } catch (err) {
      notify('err', mapJourneyErrorAr(err, 'تعذر الحذف.'));
    } finally {
      setBusy(false);
      setConfirmDelete(null);
    }
  };

  return (
    <div dir="rtl" className="space-y-6 text-right">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-[#071A3D] flex items-center gap-2">
            <Compass className="w-6 h-6 text-[#16958E]" />
            <span>منشئ رحلتك في الطب (Daleelak Journey Builder)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            أنشئ السنوات والمواد والوحدات والدروس التفاعلية (7 أنواع أنشطة) وراجعها كمسودة قبل النشر.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void loadYearsAndStats()}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            تحديث
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setJsonImportModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-white border border-[#16958E] text-[#16958E] hover:bg-[#16958E]/10 disabled:opacity-50 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileJson className="w-4 h-4" />
            استيراد JSON
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setImportResult(null);
              setImportProgress(null);
              setImportModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#16958E] hover:bg-[#127c76] disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            استيراد المنهج الأكاديمي (مسودات)
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleInitSixYears}
            className="px-4 py-2 rounded-xl bg-[#071A3D] hover:bg-[#0d285a] disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" />
            تهيئة السنوات الـ 6 (هيكل فارغ)
          </button>
        </div>
      </div>

      {/* Inline Toast */}
      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-bold ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Summary Stats */}
      {summaryStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <p className="text-[11px] font-bold text-slate-500">السنوات الدراسية</p>
            <p className="text-2xl font-extrabold text-[#071A3D] mt-1">{summaryStats.yearsCount}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <p className="text-[11px] font-bold text-slate-500">المواد (المنشور / الكل)</p>
            <p className="text-2xl font-extrabold text-[#16958E] mt-1">
              {summaryStats.publishedSubjectsCount} / {summaryStats.subjectsCount}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <p className="text-[11px] font-bold text-slate-500">الوحدات / الأجزاء</p>
            <p className="text-2xl font-extrabold text-[#071A3D] mt-1">{summaryStats.partsCount}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <p className="text-[11px] font-bold text-slate-500">الدروس (المنشور / الكل)</p>
            <p className="text-2xl font-extrabold text-[#16958E] mt-1">
              {summaryStats.publishedLessonsCount} / {summaryStats.lessonsCount}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500 bg-white rounded-2xl border border-slate-200">
          جاري تحميل بيانات منشئ الرحلة...
        </div>
      ) : years.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
          <GraduationCap className="w-10 h-10 text-[#16958E] mx-auto" />
          <h3 className="text-base font-extrabold text-[#071A3D]">لم تتم تهيئة السنوات الدراسية بعد</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            اضغط «تهيئة السنوات الـ 6» لإنشاء هيكل السنوات من الأولى حتى السادسة بدون إضافة أي محتوى طبي مختلق.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Year Pills */}
          <div className="flex flex-wrap gap-2">
            {years.map((y) => (
              <button
                key={y.id}
                type="button"
                onClick={() => {
                  setSelectedYearId(y.id);
                  setSelectedSubject(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  selectedYearId === y.id
                    ? 'bg-[#16958E] border-[#16958E] text-white'
                    : 'bg-white border-slate-200 text-[#071A3D] hover:border-[#16958E]'
                }`}
              >
                {y.nameAr}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Subjects Column */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#071A3D] flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#16958E]" />
                  المواد ({subjects.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSubject({
                      nameAr: '',
                      nameEn: '',
                      description: '',
                      coverImage: '',
                      status: 'draft',
                      order: subjects.length + 1,
                    });
                    setSubjectModalOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#071A3D] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  مادة
                </button>
              </div>

              {subjects.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  لا توجد مواد في هذه السنة بعد.
                </p>
              ) : (
                <div className="space-y-2">
                  {subjects.map((subj) => {
                    const active = selectedSubject?.id === subj.id;
                    return (
                      <div
                        key={subj.id}
                        className={`p-3 rounded-xl border transition-all ${
                          active
                            ? 'bg-[#BCEBFF]/30 border-[#16958E]'
                            : 'bg-slate-50 border-slate-200 hover:border-[#16958E]/60'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedSubject(subj)}
                          className="w-full text-right cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold text-[#071A3D] truncate">
                              {subj.nameAr}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                subj.status === 'published'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {subj.status === 'published' ? 'منشورة' : 'مسودة'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {subj.partsCount || 0} وحدات • {subj.lessonsCount || 0} دروس منشورة
                          </p>
                        </button>
                        <div className="mt-2 flex items-center gap-2 pt-2 border-t border-slate-200/70">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubject(subj);
                              setSubjectModalOpen(true);
                            }}
                            className="text-[11px] font-bold text-[#071A3D] hover:text-[#16958E] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" /> تعديل
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleSubjectStatus(subj)}
                            className="text-[11px] font-bold text-[#16958E] hover:underline cursor-pointer"
                          >
                            {subj.status === 'published' ? 'تحويل لمسودة' : 'نشر'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                kind: 'subject',
                                id: subj.id,
                                subjectId: subj.id,
                                label: subj.nameAr,
                              })
                            }
                            className="text-[11px] font-bold text-rose-600 hover:underline mr-auto cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Parts & Lessons Column */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
              {!selectedSubject ? (
                <div className="py-16 text-center text-slate-500 space-y-2">
                  <Layers className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="text-sm font-bold text-[#071A3D]">اختر مادة من القائمة لعرض وإدارة وحداتها ودروسها</p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-extrabold text-[#071A3D]">
                        {selectedSubject.nameAr}
                      </h3>
                      <p className="text-[11px] text-slate-500" dir="ltr">
                        {selectedSubject.nameEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPart({
                          titleAr: '',
                          titleEn: '',
                          description: '',
                          xpBonus: 30,
                          requirePreviousPart: true,
                          status: 'draft',
                          order: parts.length + 1,
                        });
                        setPartModalOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#16958E] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      إضافة وحدة / جزء
                    </button>
                  </div>

                  {parts.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      لا توجد وحدات في هذه المادة بعد. أضف أول وحدة للبدء ببناء الدروس.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {parts.map((part, pIdx) => {
                        const partLessons = lessons
                          .filter((l) => l.partId === part.id)
                          .sort((a, b) => {
                            if (a.isFinalChallenge !== b.isFinalChallenge) {
                              return a.isFinalChallenge ? 1 : -1;
                            }
                            return a.order - b.order;
                          });

                        return (
                          <div key={part.id} className="rounded-2xl border border-slate-200 overflow-hidden">
                            <div className="p-3.5 bg-slate-50 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-extrabold text-[#071A3D]">
                                    الوحدة {pIdx + 1}: {part.titleAr}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      part.status === 'published'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {part.status === 'published' ? 'منشورة' : 'مسودة'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  مكافأة الإتمام: +{part.xpBonus} XP • {partLessons.length} دروس
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => void handleMovePart(pIdx, -1)}
                                  disabled={pIdx === 0 || busy}
                                  className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleMovePart(pIdx, 1)}
                                  disabled={pIdx === parts.length - 1 || busy}
                                  className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPart(part);
                                    setPartModalOpen(true);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold cursor-pointer"
                                >
                                  تعديل
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleTogglePartStatus(part)}
                                  className="px-2.5 py-1 rounded-lg bg-[#BCEBFF]/50 text-[#071A3D] text-[11px] font-bold cursor-pointer"
                                >
                                  {part.status === 'published' ? 'مسودة' : 'نشر'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLessonModalState({
                                      yearId: selectedSubject.yearId,
                                      subjectId: selectedSubject.id,
                                      partId: part.id,
                                      order: partLessons.length + 1,
                                      status: 'draft',
                                      xpReward: 20,
                                      estimatedMinutes: 5,
                                      requirePreviousLesson: true,
                                      activities: [],
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-[#071A3D] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" /> درس
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({
                                      kind: 'part',
                                      id: part.id,
                                      subjectId: selectedSubject.id,
                                      label: part.titleAr,
                                    })
                                  }
                                  className="p-1.5 text-rose-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Lessons inside part */}
                            <div className="p-3 space-y-2">
                              {partLessons.length === 0 ? (
                                <p className="text-[11px] text-slate-400 text-center py-3">
                                  لا توجد دروس بعد — اضغط «+ درس» لإضافة أول درس تفاعلي.
                                </p>
                              ) : (
                                partLessons.map((lesson, lIdx) => (
                                  <div
                                    key={lesson.id}
                                    className="p-2.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="w-6 h-6 rounded-full bg-slate-100 text-[#071A3D] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                                        {lIdx + 1}
                                      </span>
                                      <div className="min-w-0">
                                        <p className="text-xs sm:text-sm font-extrabold text-[#071A3D] flex items-center gap-1.5 truncate">
                                          {lesson.isFinalChallenge && (
                                            <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                          )}
                                          <span className="truncate">{lesson.titleAr}</span>
                                        </p>
                                        <p className="text-[10px] text-slate-500 flex items-center gap-2">
                                          <span>{lesson.activities?.length || 0} أنشطة</span>
                                          <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                                            <Zap className="w-2.5 h-2.5 fill-current" />
                                            +{lesson.xpReward} XP
                                          </span>
                                          <span>
                                            {lesson.status === 'published' ? 'منشور' : 'مسودة'}
                                          </span>
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => void handleMoveLesson(part.id, lIdx, -1)}
                                        disabled={lIdx === 0 || busy}
                                        className="p-1 rounded-lg bg-slate-100 disabled:opacity-35 cursor-pointer"
                                      >
                                        <ArrowUp className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void handleMoveLesson(part.id, lIdx, 1)}
                                        disabled={lIdx === partLessons.length - 1 || busy}
                                        className="p-1 rounded-lg bg-slate-100 disabled:opacity-35 cursor-pointer"
                                      >
                                        <ArrowDown className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setLessonModalState(lesson)}
                                        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-[#BCEBFF]/60 text-[11px] font-bold text-[#071A3D] inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <Eye className="w-3 h-3" /> تعديل / معاينة
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void handleToggleLessonStatus(lesson)}
                                        className="px-2 py-1 rounded-lg bg-[#16958E]/15 text-[#16958E] text-[11px] font-bold cursor-pointer"
                                      >
                                        {lesson.status === 'published' ? 'إخفاء' : 'نشر'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmDelete({
                                            kind: 'lesson',
                                            id: lesson.id,
                                            subjectId: selectedSubject.id,
                                            label: lesson.titleAr,
                                          })
                                        }
                                        className="p-1 text-rose-600 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subject Modal */}
      <Modal
        isOpen={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        title={editingSubject?.id ? 'تعديل مادة' : 'إضافة مادة جديدة'}
        maxWidth="max-w-lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubjectModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSaveSubject()}
              className="px-5 py-2 rounded-xl bg-[#16958E] text-white text-xs font-extrabold cursor-pointer"
            >
              حفظ المادة
            </button>
          </div>
        }
      >
        {editingSubject && (
          <div className="space-y-3 text-right" dir="rtl">
            <input
              type="text"
              value={editingSubject.nameAr || ''}
              onChange={(e) => setEditingSubject({ ...editingSubject, nameAr: e.target.value })}
              placeholder="اسم المادة بالعربية *"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="text"
              dir="ltr"
              value={editingSubject.nameEn || ''}
              onChange={(e) => setEditingSubject({ ...editingSubject, nameEn: e.target.value })}
              placeholder="Subject name in English *"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              value={editingSubject.description || ''}
              onChange={(e) =>
                setEditingSubject({ ...editingSubject, description: e.target.value })
              }
              placeholder="وصف مختصر للمادة"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="url"
                value={editingSubject.coverImage || ''}
                onChange={(e) =>
                  setEditingSubject({ ...editingSubject, coverImage: e.target.value })
                }
                placeholder="رابط صورة الغلاف (اختياري)"
                className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <label className="px-3 py-2 rounded-xl bg-[#071A3D] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {subjUploading ? 'جاري الضغط...' : 'رفع غلاف'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setSubjUploading(true);
                    try {
                      const res = await processCoverImageFile(f);
                      setEditingSubject((prev) =>
                        prev ? { ...prev, coverImage: res.dataUrl } : prev
                      );
                    } catch (err) {
                      notify('err', err instanceof Error ? err.message : 'تعذر رفع الغلاف.');
                    } finally {
                      setSubjUploading(false);
                    }
                  }}
                />
              </label>
            </div>
            <select
              value={editingSubject.status || 'draft'}
              onChange={(e) =>
                setEditingSubject({
                  ...editingSubject,
                  status: e.target.value as JourneyPublishStatus,
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
            >
              <option value="draft">مسودة (مخفي عن الطلاب)</option>
              <option value="published">منشورة للطلاب</option>
            </select>
          </div>
        )}
      </Modal>

      {/* Part Modal */}
      <Modal
        isOpen={partModalOpen}
        onClose={() => setPartModalOpen(false)}
        title={editingPart?.id ? 'تعديل وحدة / جزء' : 'إضافة وحدة / جزء جديد'}
        maxWidth="max-w-lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPartModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSavePart()}
              className="px-5 py-2 rounded-xl bg-[#16958E] text-white text-xs font-extrabold cursor-pointer"
            >
              حفظ الوحدة
            </button>
          </div>
        }
      >
        {editingPart && (
          <div className="space-y-3 text-right" dir="rtl">
            <input
              type="text"
              value={editingPart.titleAr || ''}
              onChange={(e) => setEditingPart({ ...editingPart, titleAr: e.target.value })}
              placeholder="عنوان الوحدة بالعربية *"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="text"
              dir="ltr"
              value={editingPart.titleEn || ''}
              onChange={(e) => setEditingPart({ ...editingPart, titleEn: e.target.value })}
              placeholder="Part title in English (optional)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              value={editingPart.description || ''}
              onChange={(e) => setEditingPart({ ...editingPart, description: e.target.value })}
              placeholder="وصف مختصر للوحدة"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  مكافأة إتمام الوحدة (XP)
                </label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={editingPart.xpBonus ?? 30}
                  onChange={(e) =>
                    setEditingPart({ ...editingPart, xpBonus: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">الحالة</label>
                <select
                  value={editingPart.status || 'draft'}
                  onChange={(e) =>
                    setEditingPart({
                      ...editingPart,
                      status: e.target.value as JourneyPublishStatus,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  <option value="draft">مسودة</option>
                  <option value="published">منشورة</option>
                </select>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#071A3D] cursor-pointer">
              <input
                type="checkbox"
                checked={editingPart.requirePreviousPart !== false}
                onChange={(e) =>
                  setEditingPart({ ...editingPart, requirePreviousPart: e.target.checked })
                }
              />
              يتطلب إكمال الوحدة السابقة قبل فتح هذه الوحدة
            </label>
          </div>
        )}
      </Modal>

      {/* Lesson Editor Modal */}
      {lessonModalState && (
        <JourneyLessonEditorModal
          isOpen
          initialLesson={lessonModalState}
          unitLessons={lessons.filter((l) => l.partId === lessonModalState.partId)}
          onClose={() => setLessonModalState(null)}
          onSave={async (payload) => {
            await JourneyService.saveLesson(payload);
            await loadSubjectDetails(payload.subjectId);
            await loadSubjects(selectedYearId);
            setSummaryStats(await JourneyService.fetchAdminSummaryStats());
            notify('ok', 'تم حفظ الدرس التفاعلي بنجاح.');
          }}
        />
      )}

      {/* In-Page Delete Confirmation Modal (No browser confirm/alert) */}
      <Modal
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="تأكيد الحذف"
        maxWidth="max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleConfirmDelete()}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
            >
              نعم، احذف
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-700 text-right leading-relaxed" dir="rtl">
          هل أنت متأكد من حذف{' '}
          <span className="font-extrabold text-[#071A3D]">{confirmDelete?.label}</span>؟
          {confirmDelete?.kind === 'subject' &&
            ' سيتم أيضاً حذف جميع الوحدات والدروس التابعة لهذه المادة.'}
          {confirmDelete?.kind === 'part' && ' سيتم أيضاً حذف جميع الدروس التابعة لهذه الوحدة.'}
        </p>
      </Modal>

      {/* One-Click Academic Curriculum Draft Batch Importer Modal */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => {
          if (!importing) setImportModalOpen(false);
        }}
        title="استيراد المنهج الأكاديمي (مسودات Draft)"
        maxWidth="max-w-xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={importing}
              onClick={() => setImportModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-xs font-bold cursor-pointer"
            >
              {importResult ? 'إغلاق' : 'إلغاء'}
            </button>
            {!importResult && (
              <button
                type="button"
                disabled={importing}
                onClick={() => void handleRunCurriculumImport()}
                className="px-5 py-2 rounded-xl bg-[#16958E] hover:bg-[#127c76] disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {importing ? 'جاري الاستيراد...' : 'بدء الاستيراد التلقائي (3 دفعات)'}
              </button>
            )}
          </div>
        }
      >
        <div className="space-y-4 text-right" dir="rtl">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            سيقوم هذا الإجراء باستيراد منهج <span className="font-extrabold text-[#071A3D]">التشريح والفسيولوجي والبايوكيمستري</span> للسنوات الأولى والثانية والثالثة تلقائياً عبر 3 دفعات، مع الحفاظ التام على جميع البيانات المنشورة حالياً.
          </p>

          {/* Batches breakdown */}
          <div className="space-y-2">
            {seedSummary.batches.map((b) => (
              <div
                key={b.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-extrabold text-[#071A3D]">{b.labelAr}</span>
                  <span className="text-slate-500 mr-2" dir="ltr">
                    ({b.curriculumRef})
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-700">
                  {b.newSubjectsCount > 0 ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#BCEBFF]/60 text-[#071A3D]">
                      +{b.newSubjectsCount} مواد جديدة
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      إضافة إلى {b.reusedSubjectsCount} مواد قائمة
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200">
                    {b.partsCount} وحدات
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200">
                    {b.lessonsCount} دروس
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200">
                    {b.activitiesCount} نشاطاً
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-1 leading-relaxed">
            <p className="font-extrabold">ضمانات الأمان قبل الاستيراد:</p>
            <ul className="list-disc pr-4 space-y-0.5">
              <li>تُحفظ جميع المواد والوحدات والدروس الجديدة بحالة <strong>مسودة (Draft)</strong> مخفية عن الطلاب حتى تراجعها وتنشرها.</li>
              <li>يتخطى المستورد تلقائياً أي عنصر موجود مسبقاً بنفس المعرّف دون تعديل أو حذف أو تكرار.</li>
              <li>لا يمسّ وحدة «مقدمة الى التشريح» المنشورة ولا درسها ولا مادة «طب المجتمع».</li>
            </ul>
          </div>

          {/* Live progress bar */}
          {importing && importProgress && (
            <div className="space-y-2 p-3.5 rounded-xl bg-[#BCEBFF]/20 border border-[#16958E]/30">
              <div className="flex items-center justify-between text-xs font-bold text-[#071A3D]">
                <span className="truncate">{importProgress.phaseLabel}</span>
                <span>{importProgress.percent}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-[#16958E] transition-all duration-200"
                  style={{ width: `${importProgress.percent}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-600">
                تمت معالجة {importProgress.current} من {importProgress.total} خطوة
              </p>
            </div>
          )}

          {/* Completion summary */}
          {importResult && (
            <div className="space-y-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
              <div className="flex items-center gap-1.5 font-extrabold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>اكتملت عملية الاستيراد التلقائي بنجاح</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-white border border-emerald-100">
                  <p className="text-[10px] text-slate-500 font-bold">المواد الجديدة</p>
                  <p className="text-base font-extrabold text-[#071A3D]">
                    {importResult.createdSubjects}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    تم تخطي {importResult.skippedSubjects}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-white border border-emerald-100">
                  <p className="text-[10px] text-slate-500 font-bold">الوحدات الجديدة</p>
                  <p className="text-base font-extrabold text-[#071A3D]">
                    {importResult.createdParts}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    تم تخطي {importResult.skippedParts}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-white border border-emerald-100">
                  <p className="text-[10px] text-slate-500 font-bold">الدروس الجديدة</p>
                  <p className="text-base font-extrabold text-[#071A3D]">
                    {importResult.createdLessons}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    تم تخطي {importResult.skippedLessons}
                  </p>
                </div>
              </div>
              {importResult.errors.length > 0 && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 space-y-1 max-h-36 overflow-y-auto">
                  <p className="font-extrabold">
                    ملاحظات / أخطاء ({importResult.errors.length}):
                  </p>
                  {importResult.errors.slice(0, 10).map((e, i) => (
                    <p key={`${e.id}-${i}`} className="text-[11px]">
                      • {e.label}: {e.message}
                    </p>
                  ))}
                  {importResult.errors.length > 10 && (
                    <p className="text-[11px] font-bold">
                      ...و {importResult.errors.length - 10} أخطاء إضافية.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* External JSON File Importer Modal */}
      <JourneyJsonImportModal
        isOpen={jsonImportModalOpen}
        years={years}
        allSubjects={allSubjects}
        defaultYearId={selectedYearId || undefined}
        defaultSubjectId={selectedSubject?.id || undefined}
        onClose={() => setJsonImportModalOpen(false)}
        onImported={async (res) => {
          await loadYearsAndStats();
          if (selectedYearId) {
            await loadSubjects(selectedYearId);
          }
          if (selectedSubject) {
            await loadSubjectDetails(selectedSubject.id);
          }
          if (res.totalFailed === 0) {
            notify(
              'ok',
              `تم استيراد JSON بنجاح: المضاف ${res.totalCreated}، المتخطى ${res.totalSkipped}، الفاشل ${res.totalFailed}.`
            );
          } else {
            notify(
              'err',
              `اكتمل استيراد JSON: المضاف ${res.totalCreated}، المتخطى ${res.totalSkipped}، الفاشل ${res.totalFailed}. راجع الملخص.`
            );
          }
        }}
      />
    </div>
  );
};
