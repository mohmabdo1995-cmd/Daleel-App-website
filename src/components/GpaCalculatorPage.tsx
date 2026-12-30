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

interface GpaCalculatorPageProps {
  onBack: () => void;
}

interface GpaFormDraft {
  newCourseName: string;
  newCourseCredits: number;
  newCourseGrade: number;
}

const GRADE_SCALE = [
  { letter: 'A+', point: 4.0, label: 'ممتاز مرتفع' },
  { letter: 'A', point: 3.75, label: 'ممتاز' },
  { letter: 'B+', point: 3.5, label: 'جيد جداً مرتفع' },
  { letter: 'B', point: 3.0, label: 'جيد جداً' },
  { letter: 'C+', point: 2.5, label: 'جيد مرتفع' },
  { letter: 'C', point: 2.0, label: 'جيد' },
  { letter: 'D+', point: 1.5, label: 'مقبول مرتفع' },
  { letter: 'D', point: 1.0, label: 'مقبول' },
  { letter: 'F', point: 0.0, label: 'راسب' },
];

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
  const [newCourseCredits, setNewCourseCredits] = useState<number>(initialDraft?.newCourseCredits ?? 3);
  const [newCourseGrade, setNewCourseGrade] = useState<number>(initialDraft?.newCourseGrade ?? 4.0);
  const [gpaError, setGpaError] = useState<string | null>(null);

  useEffect(() => {
    if (newCourseName.trim() || newCourseCredits !== 3 || newCourseGrade !== 4.0) {
      setDraftState<GpaFormDraft>('gpa_form_draft', {
        newCourseName,
        newCourseCredits,
        newCourseGrade,
      });
    } else {
      clearDraftState('gpa_form_draft');
    }
  }, [newCourseName, newCourseCredits, newCourseGrade]);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    setGpaError(null);

    const matchedGrade = GRADE_SCALE.find((g) => g.point === newCourseGrade) || GRADE_SCALE[0];
    try {
      await addGpaCourse({
        name: newCourseName.trim(),
        credits: Math.min(12, Math.max(1, Number(newCourseCredits) || 1)),
        gradePoint: newCourseGrade,
        gradeLetter: matchedGrade.letter,
      });
      clearDraftState('gpa_form_draft');
      setNewCourseName('');
      setNewCourseCredits(3);
      setNewCourseGrade(4.0);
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

  const totalCredits = courses.reduce((acc, c) => acc + c.credits, 0);
  const totalPoints = courses.reduce((acc, c) => acc + c.credits * c.gradePoint, 0);
  const numericGpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
  const gpa = numericGpa.toFixed(2);

  const gpaStanding =
    totalCredits === 0
      ? 'أضف مقرراتك لبدء الحساب'
      : numericGpa >= 3.7
      ? 'امتياز'
      : numericGpa >= 3.0
      ? 'جيد جداً'
      : numericGpa >= 2.0
      ? 'جيد'
      : numericGpa >= 1.0
      ? 'مقبول'
      : 'يحتاج لتحسين';

  return (
    <div className="max-w-[1200px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
      <PageHero
        eyebrow="أداة التخطيط الأكاديمي · GPA"
        title="حاسبة المعدل التراكمي"
        subtitle="احسب معدلك الفصلي والتراكمي بدقة وفق نظام الساعات المعتمدة، مع مزامنة تلقائية في حسابك."
        illustration={APP_ILLUSTRATIONS.studyBooks}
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
                <span>إجمالي الساعات: {totalCredits} ساعة</span>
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
                className="sm:col-span-6 h-11 px-3.5 rounded-xl bg-[#F6FAFB] border border-[#E3EDF0] text-[#071A3D] text-xs font-semibold focus:border-[#16958E] focus:bg-white outline-none"
              />

              <input
                type="number"
                min={1}
                max={12}
                placeholder="الساعات"
                value={newCourseCredits}
                onChange={(e) => setNewCourseCredits(Number(e.target.value))}
                className="sm:col-span-2 h-11 px-3.5 rounded-xl bg-[#F6FAFB] border border-[#E3EDF0] text-[#071A3D] text-xs font-mono font-bold focus:border-[#16958E] focus:bg-white outline-none"
              />

              <select
                value={newCourseGrade}
                onChange={(e) => setNewCourseGrade(Number(e.target.value))}
                className="sm:col-span-4 h-11 px-3.5 rounded-xl bg-[#F6FAFB] border border-[#E3EDF0] text-[#071A3D] text-xs font-bold focus:border-[#16958E] focus:bg-white outline-none"
              >
                {GRADE_SCALE.map((g) => (
                  <option key={g.letter} value={g.point}>
                    {g.letter} ({g.point.toFixed(2)}) — {g.label}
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
                لم تضف أي مقررات بعد. أدخل اسم المادة وعدد الساعات والتقدير أعلاه ثم اضغط «إضافة».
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
                      <p className="text-[11px] text-[#5C6F7E] mt-0.5">
                        {course.credits} ساعات معتمدة
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <span className="px-2.5 py-1 rounded-lg bg-[#DBF2EE] text-[#0E6D68] text-xs font-mono font-bold">
                        {course.gradeLetter} ({course.gradePoint.toFixed(2)})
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
              {GRADE_SCALE.map((g) => (
                <div
                  key={g.letter}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-9 text-center py-0.5 rounded-lg bg-[#F1F6F8] font-mono font-extrabold text-[#071A3D]">
                      {g.letter}
                    </span>
                    <span className="font-semibold text-[#5C6F7E]">{g.label}</span>
                  </div>
                  <span className="font-mono font-bold text-[#16958E] tabular-nums">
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
