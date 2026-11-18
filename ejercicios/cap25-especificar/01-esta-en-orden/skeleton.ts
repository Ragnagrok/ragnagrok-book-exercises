/** A student and their grade. `undefined` means they don't have a grade yet. */
export interface Student {
  readonly name: string;
  readonly grade: number | undefined;
}

/**
 * Says whether the list is in the order `rank` promises: by grade, from highest to lowest;
 * with the same grade, by name in alphabetical order (`a.name.localeCompare(b.name)`); and the
 * students without a grade at the end, also by name. It only looks at the order, not at who is
 * on the list. It has no precondition: an empty list and a list of one are in order.
 */
export function isRanked(students: readonly Student[]): boolean {
  // to do
  return false;
}
