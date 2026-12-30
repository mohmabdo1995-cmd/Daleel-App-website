import { GpaCourse } from '../types';

export interface GradeScaleEntry {
  letter: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  point: number;
  label: string;
  rangeLabel: string;
}

/**
 * Official Nile Valley University GPA grading scale (4.00 max).
 * Single source of truth used by GpaCalculatorPage, GpaCalculatorModal,
 * and recalculation of previously saved courses.
 */
export const GPA_SCALE: readonly GradeScaleEntry[] = [
  { letter: 'A+', point: 4.0, label: 'ممتاز', rangeLabel: 'من 80 إلى 100' },
  { letter: 'A', point: 3.25, label: 'ممتاز', rangeLabel: 'من 75 إلى أقل من 80' },
  { letter: 'B+', point: 3.0, label: 'جيد جداً', rangeLabel: 'من 70 إلى أقل من 75' },
  { letter: 'B', point: 2.75, label: 'جيد جداً', rangeLabel: 'من 65 إلى أقل من 70' },
  { letter: 'C+', point: 2.5, label: 'جيد', rangeLabel: 'من 60 إلى أقل من 65' },
  { letter: 'C', point: 2.25, label: 'جيد', rangeLabel: 'من 55 إلى أقل من 60' },
  { letter: 'D', point: 2.0, label: 'مقبول', rangeLabel: 'من 50 إلى أقل من 55' },
  { letter: 'F', point: 0.0, label: 'رسوب', rangeLabel: 'أقل من 50' },
] as const;

export const DEFAULT_GRADE_LETTER: GradeScaleEntry['letter'] = 'A+';

export function getGradeEntryByLetter(letter: string | null | undefined): GradeScaleEntry | undefined {
  if (!letter) return undefined;
  const normalized = letter.trim().toUpperCase();
  return GPA_SCALE.find((entry) => entry.letter === normalized);
}

/**
 * Resolves a course's grade points strictly from the official scale using `gradeLetter`
 * so previously saved user courses are automatically recalculated without deleting them.
 * If a legacy saved course used the removed `D+` symbol, it gracefully falls back to
 * `D` (2.00) so no saved passing course is lost or misclassified as `F`.
 */
export function getRecalculatedGradePoint(
  course: Pick<GpaCourse, 'gradeLetter' | 'gradePoint'>
): number {
  const entry = getGradeEntryByLetter(course.gradeLetter);
  if (entry) return entry.point;

  const normalized = (course.gradeLetter || '').trim().toUpperCase();
  if (normalized === 'D+') {
    return 2.0;
  }

  return 0.0;
}

export function getRecalculatedGradeLabel(
  course: Pick<GpaCourse, 'gradeLetter' | 'gradePoint'>
): string {
  const entry = getGradeEntryByLetter(course.gradeLetter);
  if (entry) return entry.label;

  const normalized = (course.gradeLetter || '').trim().toUpperCase();
  if (normalized === 'D+') {
    return 'مقبول';
  }

  return 'رسوب';
}

export function getGpaStanding(gpa: number, totalCourses: number): string {
  if (totalCourses <= 0) return 'أضف مقرراتك لبدء الحساب';
  if (gpa >= 3.25) return 'ممتاز';
  if (gpa >= 2.75) return 'جيد جداً';
  if (gpa >= 2.25) return 'جيد';
  if (gpa >= 2.0) return 'مقبول';
  return 'رسوب';
}

export interface GpaSummary {
  totalCourses: number;
  totalPoints: number;
  gpa: number;
  formattedGpa: string;
  standing: string;
}

/**
 * Computes semester/cumulative GPA as the arithmetic mean of grade points
 * across all added courses (equal weight per course).
 * F courses count in totalCourses with 0.00 points.
 */
export function calculateGpaSummary(courses: GpaCourse[]): GpaSummary {
  const totalCourses = courses.length;
  let totalPoints = 0;

  for (const course of courses) {
    totalPoints += getRecalculatedGradePoint(course);
  }

  const gpa = totalCourses > 0 ? totalPoints / totalCourses : 0;

  return {
    totalCourses,
    totalPoints,
    gpa,
    formattedGpa: gpa.toFixed(2),
    standing: getGpaStanding(gpa, totalCourses),
  };
}
