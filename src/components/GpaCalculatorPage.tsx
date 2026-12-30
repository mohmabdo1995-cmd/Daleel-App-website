import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Plus,
  Trash2,
  Award,
  RotateCcw,
  ShieldCheck,
  LogIn,
  BookOpen,
} from 'lucide-react';
import { PageHero } from './common/PageHero';
import { APP_ILLUSTRATIONS } from '../assets/illustrations';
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

interface GpaCalculatorPageProps {
  onBack: () => void;
}

interface GpaFormDraft {
  newCourseName: string;
  newCourseGrade?: number;
  newCourseGradeLetter?: string;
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

export const GpaCalculatorPage: React.FC<GpaCalculatorPageProps> = ({ onBack }) => {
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
        gradeLetter: selectedGrade.letter,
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

  const { totalCourses, formattedGpa: gpa, standing: gpaStanding } = calculateGpaSummary(courses);

  return (
    <div className="max-w-[1200px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
      <PageHero
        eyebrow="أداة التخطيط الأكاديمي · GPA"
        title="حاسبة المعدل التراكمي"
        subtitle="احسب معدلك الفصلي والتراكمي بدقة وفق التقديرات المعتمدة، مع مزامنة تلقائية في حسابك."
        illustration={APP_ILLUSTRATIONS.gpaCertificate}
        illustrationAlt="حاسبة المعدل التراكمي GPA"
        tone="peach"
        onBack={onBack}
      />

      {gpaError && (
        <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between gap-2">
          <span>{gpaError}</span>
          <button
            type="button"
            onClick={() => setGpaError(null)}
            className="underline cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left Main Area: Result + Form + Courses List */}
        <section className="lg:col-span-8 space-y-5">
          {/* GPA Summary Card */}
          <div className="rounded-3xl bg-gradient-to-l from-[#071A3D] via-[#0E315E] to-[#16958E] text-white p-6 sm:p-7 flex items-center justify-between gap-4 shadow-md">
            <div className="space-y-1.5 text-right">
              <p className="text-xs font-bold text-[#BCEBFF]">المعدل التراكمي المحسوب</p>
              <p className="text-4xl sm:text-5xl font-black font-mono tabular-nums tracking-tight">
                {gpa}
                <span className="text-lg font-bold text-[#BCEBFF]/80 mr-2">/ 4.00</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-white/90 pt-1">
                <span>عدد المقررات: {totalCourses}</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-white/15 font-extrabold">
                  {gpaStanding}
                </span>
              </div>
            </div>
            <Award className="w-16 h-16 text-[#BCEBFF]/85 flex-shrink-0 hidden sm:block" />
          </div>

          {/* Sync Status */}
          <div className="app-card px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            {isAuthenticated ? (
              <span className="inline-flex items-center gap-1.5 font-bold text-[#0E6D68]">
                <ShieldCheck className="w-4 h-4" />
                مقرراتك محفوظة ومتزامنة في حسابك السحابي
              </span>
            ) : (
              <>
                <span className="text-[#5C6F7E] font-semibold">
                  المقررات محفوظة على هذا الجهاز فقط حالياً.
                </span>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="inline-flex items-center gap-1.5 font-extrabold text-[#16958E] hover:underline cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>سجّل الدخول للمزامنة</span>
                </button>
              </>
            )}
          </div>

          {/* Add Course Form */}
          <form onSubmit={handleAddCourse} className="app-card p-5 space-y-4">
            <h2 className="text-sm font-black text-[#071A3D] flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#A84332]" />
              <span>إضافة مقرر دراسي جديد</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                placeholder="اسم المادة (مثل: Anatomy)"
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                className="sm:col-span-7 h-11 px-3.5 rounded-xl bg-[#F6FAFB] border border-[#E3EDF0] text-[#071A3D] text-xs font-semibold focus:border-[#16958E] focus:bg-white outline-none"
              />

              <select
                value={newCourseGradeLetter}
                onChange={(e) => setNewCourseGradeLetter(e.target.value as GradeScaleEntry['letter'])}
                className="sm:col-span-5 h-11 px-3.5 rounded-xl bg-[#F6FAFB] border border-[#E3EDF0] text-[#071A3D] text-xs font-bold focus:border-[#16958E] focus:bg-white outline-none"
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
              className="w-full h-11 rounded-xl bg-[#071A3D] hover:bg-[#16958E] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة إلى قائمة المواد</span>
            </button>
          </form>

          {/* Courses List */}
          <div className="app-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-[#071A3D] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#16958E]" />
                <span>المقررات المضافة ({courses.length})</span>
              </h2>
              {courses.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة ضبط</span>
                </button>
              )}
            </div>

            {courses.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#F6FAFB] border border-dashed border-[#DCECEF] text-center text-xs text-[#5C6F7E]">
                لم تضف أي مقررات بعد. أدخل اسم المادة والتقدير أعلاه ثم اضغط «إضافة».
              </div>
            ) : (
              <div className="space-y-2">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="rounded-2xl bg-[#F6FAFB] border border-[#E3EDF0] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 text-right">
                      <p className="text-xs sm:text-sm font-extrabold text-[#071A3D] truncate">
                        {course.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <span
                        dir="ltr"
                        className="px-2.5 py-1 rounded-lg bg-[#DBF2EE] text-[#0E6D68] text-xs font-mono font-bold inline-flex items-center gap-1"
                      >
                        <span>{course.gradeLetter}</span>
                        <span>({getRecalculatedGradePoint(course).toFixed(2)})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course.id)}
                        aria-label={`حذف ${course.name}`}
                        className="w-8 h-8 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Sidebar: Grade Scale Reference */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="app-card p-5 space-y-3">
            <h2 className="text-sm font-black text-[#071A3D]">جدول التقديرات المعتمد (4.00)</h2>
            <div className="divide-y divide-[#EEF4F6]">
              {GPA_SCALE.map((g) => (
                <div
                  key={g.letter}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      dir="ltr"
                      className="w-9 flex-shrink-0 text-center py-0.5 rounded-lg bg-[#F1F6F8] font-mono font-extrabold text-[#071A3D]"
                    >
                      {g.letter}
                    </span>
                    <div className="min-w-0 text-right">
                      <span className="font-bold text-[#071A3D] block">{g.label}</span>
                      <span className="text-[11px] text-[#5C6F7E] block">{g.rangeLabel}</span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#16958E] tabular-nums flex-shrink-0">
                    {g.point.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
