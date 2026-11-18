import type { Cursor } from "rune";

/**
 * Changes the color of one mark on the current cell: if there are reds, it takes a red and
 * puts a green; if there are greens, it takes a green and puts a red. Marks of the other
 * colors aren't touched, and the cursor doesn't move.
 *
 * Precondition: the current cell has red or green marks, but not both colors. If that
 * doesn't hold, it fails.
 */
export function alternate(c: Cursor): void {
  // to do
}
