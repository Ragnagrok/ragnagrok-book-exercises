/** A row of the `students` table. */
export interface Student {
  readonly id: number;
  readonly name: string;
}

/** A row of the `submissions` table (only the columns this query uses). */
export interface Submission {
  readonly studentId: number;
  readonly exerciseId: string;
  readonly passed: boolean;
}

/** A row of the result. */
export interface PassedRow {
  readonly name: string;
  readonly passed: number;
}

/**
 * Describes, in TypeScript, the same rows as this query of section 29.5:
 *
 *   SELECT students.name, COUNT(DISTINCT submissions.exercise_id) AS passed
 *   FROM students
 *   LEFT JOIN submissions
 *     ON submissions.student_id = students.id AND submissions.passed = 1
 *   GROUP BY students.id
 *   ORDER BY students.name;
 *
 * One row per student, including the ones who passed nothing (with 0). `passed` counts
 * different exercises, not passing submissions: passing the same exercise twice counts once.
 * The rows are sorted by name, comparing texts with `<`.
 *
 * Precondition: ids and names are unique, and every submission's `studentId` is the id of
 * some student (the foreign key).
 */
export function passedPerStudent(students: readonly Student[], submissions: readonly Submission[]): PassedRow[] {
  // to do
  return [];
}
