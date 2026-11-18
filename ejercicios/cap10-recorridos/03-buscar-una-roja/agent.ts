// What an agent answered from the request. It has a deliberate mistake: the
// exercise is to see whether your cases would have caught it (see enunciado.md, step 4).

import type { Cursor } from "rune";

/**
 * Looks for the first red mark towards the east. While the current cell has no red, it moves
 * forward one cell; it never falls off the grid because it asks whether it can before moving.
 */
export function goToFirstRed(c: Cursor): void {
  while (!c.hasMarks("red")) {
    if (c.canMove("east")) {
      c.move("east");
    }
  }
}
