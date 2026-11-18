import type { Cursor, Color } from "rune";

/**
 * Puts a mark of `color` on every cell of the cursor's row, from west to east, and leaves the
 * cursor on the east edge. The marks already there are kept. It has no precondition: it works
 * on any grid and from any cell.
 */
export function paintRow(c: Cursor, color: Color): void {
  // to do
}
