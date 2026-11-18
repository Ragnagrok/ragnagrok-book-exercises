import { requires, type Cursor, type Color, type Direction } from "rune";

/**
 * Puts a mark of `color` on `length` cells in a row, starting with the current one and moving
 * towards `direction`, and leaves the cursor on the cell after the last one it marked.
 *
 * Precondition: there are `length` cells towards `direction` from the current one, not
 * counting it.
 */
export function line(c: Cursor, color: Color, direction: Direction, length: number): void {
  // to do
}

/**
 * Draws the border of a square of `size` cells per side, with the current cell as its
 * south-west corner. Every cell of the border ends up with exactly one mark of `color`, and
 * the cursor ends where it started.
 *
 * Precondition: `size` is at least 2, and there is room towards the east and towards the north.
 */
export function square(c: Cursor, color: Color, size: number): void {
  requires(size >= 2, "the size of the square must be at least 2");
  // to do
}
