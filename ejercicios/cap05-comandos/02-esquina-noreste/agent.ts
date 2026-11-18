// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

import type { Cursor } from "rune";

/**
 * Puts a black mark on the north-east corner of the grid and leaves the cursor there.
 *
 * The example grid is 5 by 5 and the cursor starts at (0, 0), so it has to go up four rows and
 * forward four columns.
 */
export function markNorthEastCorner(c: Cursor): void {
  c.move("north");
  c.move("north");
  c.move("north");
  c.move("north");
  c.move("east");
  c.move("east");
  c.move("east");
  c.move("east");
  c.put("black");
}
