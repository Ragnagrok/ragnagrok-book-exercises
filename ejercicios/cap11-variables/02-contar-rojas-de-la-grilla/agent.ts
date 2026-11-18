// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

import type { Cursor } from "rune";

/** Counts the reds on the current row, from west to east. */
function countRedsInRow(c: Cursor): number {
  c.goToEdge("west");
  let total = c.count("red");
  while (c.canMove("east")) {
    c.move("east");
    total = total + c.count("red");
  }
  return total;
}

/**
 * Goes through the grid row by row, from south to north, keeping in `total` the count of reds
 * of each row. When it's done, `total` holds the number of reds on the grid.
 */
export function countRedsInGrid(c: Cursor): number {
  c.goToEdge("south");
  let total = countRedsInRow(c);
  while (c.canMove("north")) {
    c.move("north");
    total = countRedsInRow(c);
  }
  return total;
}
