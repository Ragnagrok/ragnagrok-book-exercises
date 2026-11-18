import type { Color, Cursor, Direction } from "rune";

/**
 * Moves one cell towards `d` and puts a mark of `color` there. The cursor ends on that cell.
 *
 * Precondition: there is a cell towards `d`. If there isn't, it fails.
 */
export function goAndMark(c: Cursor, d: Direction, color: Color): void {
  // to do
}
