// What an agent answered from the problem statement. It has a deliberate mistake: the
// exercise is to see whether your cases would have caught it (see enunciado.md, step 4).

import type { Cursor } from "rune";

/** Puts a green mark on the cell to the east of the current one. */
export function greenToTheEast(c: Cursor): void {
  c.move("east");
  c.put("green");
}
