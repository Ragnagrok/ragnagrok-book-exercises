import type { Cursor } from "rune";

/**
 * Whether the cell to the east has at least one red mark. It changes nothing: neither the
 * marks nor where the cursor is.
 *
 * Precondition: there is a cell to the east.
 */
export function redToTheEast(c: Cursor): boolean {
  return false; // to do
}
