// What an agent answered when we gave it the short request, with its two examples and nothing
// else (see enunciado.md). It passes both examples, and the result is always from highest to
// lowest. It has deliberate mistakes: the exercise is for the full specification to catch them.

/** A student and their grade. `undefined` means they don't have a grade yet. */
export interface Student {
  readonly name: string;
  readonly grade: number | undefined;
}

/** A student who has a grade. */
type Graded = Student & { readonly grade: number };

function hasGrade(s: Student): s is Graded {
  return s.grade !== undefined;
}

/**
 * Ranks the students by grade, from highest to lowest. Students without a grade can't be
 * ranked, so they're left out. It copies the list first, so the caller's list doesn't change.
 */
export function rank(students: readonly Student[]): Student[] {
  return students.filter(hasGrade).sort((a, b) => b.grade - a.grade);
}
