// What an agent answered from the request. It has a deliberate mistake: the
// exercise is to see whether your cases would have caught it (see enunciado.md, step 4).

import type { Cursor } from "rune";

/** Goes through the row from west to east and counts the reds it finds. */
export function cellsWithRed(c: Cursor): number {
  c.goToEdge("west");
  let reds = c.count("red");
  while (c.canMove("east")) {
    c.move("east");
    reds = reds + c.count("red");
  }
  return reds;
}
