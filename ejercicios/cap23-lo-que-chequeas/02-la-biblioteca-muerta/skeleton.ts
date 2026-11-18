import type { Cursor } from "rune";

// Bar chart, as a library. The bottom row holds the data: on each cell, a number of red marks.
// Above each datum goes a bar of blue marks of that height, and the top of the tallest bar (or
// bars) also gets a green mark. If every datum is zero, there are no bars and no green mark.
// The cursor starts and ends on the south-west corner.
//
// It's a library: other programs are going to use `drawBar` on its own, not only through `chart`.

/**
 * Describes the height of the tallest bar: the largest datum on the cursor's row.
 * Precondition: the cursor is on the data row. It ends on the west edge of the row.
 */
export function maxHeight(c: Cursor): number {
  // to do
  return 0;
}

/**
 * Draws a bar of `height` blue marks towards the north, starting on the cell above the
 * cursor. Precondition: the bar fits in the grid. It comes back to the cell where it started.
 */
export function drawBar(c: Cursor, height: number): void {
  // to do
}

/**
 * Draws the bar chart of the bottom row. Precondition: every bar fits in the grid.
 * It ends on the south-west corner.
 */
export function chart(c: Cursor): void {
  // to do
}
