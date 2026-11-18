/** A student and their grade. `undefined` means they don't have a grade yet. */
export interface Student {
  readonly name: string;
  readonly grade: number | undefined;
}

/**
 * Ranks the students by grade.
 *
 * Precondition: every grade is a whole number from 1 to 10, or `undefined`.
 * Result: the same students (none lost, none added), by grade from highest to lowest; with the
 * same grade, by name in alphabetical order (`localeCompare`); the students without a grade at
 * the end, also by name. It doesn't change the list it receives.
 */
export function rank(students: readonly Student[]): Student[] {
  // to do
  return [...students];
}
