import type { Color } from "rune";
import type { Cursor } from "rune";

/**
 * Draws a stripe of three cells of `color`: a mark on the current cell and on the two that
 * follow towards the east. The cursor ends where it started.
 *
 * Precondition: there are two cells to the east.
 */
export function stripe(c: Cursor, color: Color): void {
  // to do
}

/**
 * Draws a flag of three horizontal stripes, 3 cells wide: the bottom and top ones of the
 * `outer` color, the middle one of the `inner` color. The current cell is the south-west
 * corner, and the cursor ends where it started.
 *
 * For example, `flag(c, "green", "black")` draws green, black and green, from bottom
 * to top.
 *
 * Precondition: there are two cells to the east and two to the north.
 */
export function flag(c: Cursor, outer: Color, inner: Color): void {
  // to do, using stripe
}
