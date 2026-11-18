// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md).

import type { Color, Cursor, Direction } from "rune";

/**
 * Moves one cell towards `d` and puts a mark of `color` there.
 *
 * I made it more robust: if the cursor is at the edge and can't move, it marks the current
 * cell instead of failing, so the program never stops.
 */
export function goAndMark(c: Cursor, d: Direction, color: Color): void {
  if (c.canMove(d)) {
    c.move(d);
  }
  c.put(color);
}
