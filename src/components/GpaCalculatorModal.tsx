import React, { useState, useEffect } from 'react';
import { Calculator, Plus, Trash2, Award, RotateCcw, ShieldCheck, LogIn } from 'lucide-react';
import { Modal } from './common/Modal';
import { useAuth } from '../contexts/AuthContext';
import { getDraftState, setDraftState, clearDraftState } from '../services/navigationState';
import {
  GPA_SCALE,
  DEFAULT_GRADE_LETTER,
  GradeScaleEntry,
  getGradeEntryByLetter,
  getRecalculatedGradePoint,
  calculateGpaSummary,
} from '../config/gpaScale';

interface GpaFormDraft {
  newCourseName: string;
  newCourseGrade?: number;
  newCourseGradeLetter?: string;
}

interface GpaCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function resolveInitialGradeLetter(draft: GpaFormDraft | null): GradeScaleEntry['letter'] {
  const byLetter = getGradeEntryByLetter(draft?.newCourseGradeLetter);
  if (byLetter) return byLetter.letter;
  if (typeof draft?.newCourseGrade === 'number') {
    const byPoint = GPA_SCALE.find((g) => g.point === draft.newCourseGrade);
    if (byPoint) return byPoint.letter;
  }
  return DEFAULT_GRADE_LETTER;
}

export const GpaCalculatorModal: React.FC<GpaCalculatorModalProps> = ({ isOpen, onClose }) => {
  const {
    gpaCourses: courses,
    isAuthenticated,
    addGpaCourse,
    deleteGpaCourse,
    resetGpaCourses,
    openAuthModal,
  } = useAuth();

  const initialDraft = getDraftState<GpaFormDraft | null>('gpa_form_draft', null);
  const [newCourseName, setNewCourseName] = useState(initialDraft?.newCourseName || '');
  const [newCourseGradeLetter, setNewCourseGradeLetter] = useState<GradeScaleEntry['letter']>(() =>
    resolveInitialGradeLetter(initialDraft)
  );
  const [gpaError, setGpaError] = useState<string | null>(null);

  const selectedGrade = getGradeEntryByLetter(newCourseGradeLetter) || GPA_SCALE[0];

  useEffect(() => {
    if (newCourseName.trim() || newCourseGradeLetter !== DEFAULT_GRADE_LETTER) {
      setDraftState<GpaFormDraft>('gpa_form_draft', {
        newCourseName,
        newCourseGrade: selectedGrade.point,
        newCourseGradeLetter: selectedGrade.letter,
      });
    } else {
      clearDraftState('gpa_form_draft');
    }
  }, [newCourseName, newCourseGradeLetter, selectedGrade.point, selectedGrade.letter]);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    setGpaError(null);

    try {
      await addGpaCourse({
        name: newCourseName.trim(),
        credits: 1,
        gradePoint: selectedGrade.point,
        gradeLetter: selectedGrade.letter
      });

      clearDraftState('gpa_form_draft');
      setNewCourseName('');
      setNewCourseGradeLetter(DEFAULT_GRADE_LETTER);
    } catch {
      setGpaError('تعذر حفظ المادة في السحابة حالياً. تحقق من اتصالك وحاول مرة أخرى.');
    }
  };

  const handleDeleteCourse = async (id: string) => {
    setGpaError(null);
    try {
      await deleteGpaCourse(id);
    } catch {
      setGpaError('تعذر حذف المادة حالياً.');
    }
  };

  const handleReset = async () => {
    setGpaError(null);
    try {
      await resetGpaCourses();
    } catch {
      setGpaError('تعذر إعادة ضبط المقررات حالياً.');
    }
  };

  // Calculation (recalculates saved courses using the official scale)
  const { totalCourses, formattedGpa: gpa } = calculateGpaSummary(courses);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="xl"
      title="حاسبة المعدل التراكمي (GPA)"
      subtitle="حساب المعدل والدرجات التقديرية بدقة"
      icon={<Calculator className="w-5 h-5 text-[#16958E]" />}
    >
      <div className="space-y-6">
        {gpaError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center justify-between gap-2">
            <span>{gpaError}</span>
            <button
              type="button"
              onClick={() => setGpaError(null)}
              className="text-[11px] underline cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* Sync status pill */}
        <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#BCEBFF]/20 dark:bg-white/5 border border-[#E3EDF0] dark:border-[#16958E]/25 text-xs">
          {isAuthenticated ? (
            <span className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              مقررات المعدل التراكمي محفوظة ومتزامنة في حسابك
            </span>
          ) : (
            <>
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                محفوظة محلياً فقط
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal('login');
                }}
                className="flex items-center gap-1 font-bold text-[#16958E] dark:text-[#BCEBFF] hover:underline cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>سجّل الدخول للمزامنة</span>
              </button>
            </>
          )}
        </div>

        {/* GPA Result Display Box */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#071A3D] via-[#0a2558] to-[#16958E] text-white flex items-center justify-between shadow-lg">
          <div>
            <span className="text-xs text-[#BCEBFF] font-bold block mb-1">المعدل التراكمي المحسوب</span>
            <div className="text-4xl font-extrabold font-mono tracking-tight">{gpa} / 4.00</div>
            <span className="text-xs text-[#BCEBFF]/90 mt-1 block">عدد المقررات: {totalCourses}</span>
          </div>
          <Award className="w-14 h-14 text-[#BCEBFF] opacity-80" />
        </div>

        {/* Add Course Form */}
        <form onSubmit={handleAddCourse} className="p-4 rounded-2xl bg-[#BCEBFF]/10 dark:bg-[#071A3D]/60 border border-[#BCEBFF]/50 dark:border-[#16958E]/30 space-y-3">
          <div className="font-bold text-xs text-[#071A3D] dark:text-slate-300">إضافة مادة جديدة للحساب:</div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="اسم المادة (Anatomy...)"
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#071A3D] border border-[#E3EDF0] dark:border-[#16958E]/30 text-[#071A3D] dark:text-white text-xs focus:ring-2 focus:ring-[#16958E] outline-none"
            />

            <select
              value={newCourseGradeLetter}
              onChange={(e) => setNewCourseGradeLetter(e.target.value as GradeScaleEntry['letter'])}
              className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#071A3D] border border-[#E3EDF0] dark:border-[#16958E]/30 text-[#071A3D] dark:text-white text-xs focus:ring-2 focus:ring-[#16958E] outline-none"
            >
              {GPA_SCALE.map((g) => (
                <option key={g.letter} value={g.letter}>
                  {`\u2066${g.letter}\u2069 (${g.point.toFixed(2)}) — ${g.label}`}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة إلى قائمة المواد</span>
          </button>
        </form>

        {/* Courses Table */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-2">
            <span>المقررات المضافة ({courses.length})</span>
            {courses.length > 0 && (
              <button onClick={handleReset} className="text-rose-500 hover:underline flex items-center gap-1 cursor-pointer">
                <RotateCcw className="w-3 h-3" /> إعادة ضبط
              </button>
            )}
          </div>

          {courses.length === 0 ? (
            <div className="p-4 rounded-xl text-center text-xs text-slate-400 bg-slate-50 dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/10">
              لم تقم بإضافة مواد بعد. أدخل اسم المادة والتقدير بالأعلى واضغط إضافة.
            </div>
          ) : (
            courses.map((course) => (
              <div key={course.id} className="p-3 rounded-xl bg-[#BCEBFF]/15 dark:bg-[#071A3D]/40 border border-[#E3EDF0] dark:border-[#16958E]/20 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[#071A3D] dark:text-white block">{course.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    dir="ltr"
                    className="px-2.5 py-1 rounded-lg bg-[#16958E]/20 text-[#16958E] font-bold font-mono inline-flex items-center gap-1"
                  >
                    <span>{course.gradeLetter}</span>
                    <span>({getRecalculatedGradePoint(course).toFixed(2)})</span>
                  </span>
                  <button onClick={() => handleDeleteCourse(course.id)} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
