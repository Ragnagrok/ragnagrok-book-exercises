// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to write the judge that finds it (see enunciado.md).

import type { Cursor } from "rune";

/** Takes the blue and green marks off the current cell. */
function clearCell(c: Cursor): void {
  if (c.hasMarks("blue")) {
    c.take("blue");
  }
  if (c.hasMarks("green")) {
    c.take("green");
  }
}

/** Clears the cursor's whole row, from west to east. It ends on the east edge of the row. */
function clearRow(c: Cursor): void {
  c.goToEdge("west");
  clearCell(c);
  while (c.canMove("east")) {
    c.move("east");
    clearCell(c);
  }
}

/**
 * Takes every blue and green mark off the grid, and leaves every red one as it was.
 * It has no precondition. It ends on the south-west corner. Tested on the chapter's chart:
 * only the data row is left.
 */
export function clearChart(c: Cursor): void {
  c.goToEdge("south");
  clearRow(c);
  while (c.canMove("north")) {
    c.move("north");
    clearRow(c);
  }
  c.goToEdge("south");
  c.goToEdge("west");
}
