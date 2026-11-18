import type { Cursor } from "rune";

/**
 * Draws a green stripe of three cells: a green mark on the current cell and on the two that
 * follow towards the east. The cursor ends where it started.
 *
 * Precondition: there are two cells to the east.
 */
export function greenStripe(c: Cursor): void {
  // to do
}

/**
 * Same as `greenStripe`, but with black marks. The cursor ends where it started.
 *
 * Precondition: there are two cells to the east.
 */
export function blackStripe(c: Cursor): void {
  // to do
}

/**
 * Draws a flag of three horizontal stripes, 3 cells wide: green at the bottom, black in the
 * middle and green at the top. The current cell is the south-west corner of the flag, and the
 * cursor ends where it started. It must work from any cell that meets the precondition.
 *
 * Precondition: there are two cells to the east and two to the north.
 */
export function flag(c: Cursor): void {
  // to do
}
