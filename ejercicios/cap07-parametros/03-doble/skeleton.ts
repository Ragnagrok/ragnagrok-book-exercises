import type { Color, Cursor, Direction } from "rune";

/**
 * Puts a mark of `color` on the current cell and another on the neighboring cell towards
 * `direction`, and comes back to the current cell.
 *
 * Precondition: there is a cell towards `direction`.
 */
export function doubleMark(c: Cursor, color: Color, direction: Direction): void {
  // to do
}
