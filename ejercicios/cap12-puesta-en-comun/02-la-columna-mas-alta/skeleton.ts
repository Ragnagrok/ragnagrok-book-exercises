import type { Cursor } from "rune";

/**
 * Describes which column of the cursor's row holds the tallest datum, counting from 0 at the
 * west edge. If there is a tie, it describes the first of the tied ones (the westernmost).
 * Precondition: the cursor is on the data row. It ends on the west edge of the row and
 * doesn't change any mark.
 */
export function tallestColumn(c: Cursor): number {
  // to do
  return 0;
}
