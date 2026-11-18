import type { Color, Cursor } from "rune";

/**
 * Puts a mark of `color` on `length` cells in a row towards the east, starting with the
 * current one, and comes back to the cell where it started.
 *
 * Precondition: `length` is at least 1, and there are `length` cells towards the east
 * counting the current one.
 */
export function row(c: Cursor, color: Color, length: number): void {
  // to do
}

/**
 * Paints a filled rectangle of `width` by `height` cells, with a mark of `color` on each one.
 * The current cell is the south-west corner of the rectangle, and the cursor ends where it
 * started.
 *
 * Precondition: `width` and `height` are at least 1, and the rectangle fits in the grid.
 */
export function rectangle(c: Cursor, color: Color, width: number, height: number): void {
  // to do
}
