// What an agent answered from the problem statement. It has a deliberate mistake: the
// exercise is to see whether your cases would have caught it (see enunciado.md, step 4).

import type { Direction } from "rune";
import type { Cursor } from "rune";

/**
 * Puts on the current cell a mark of the color that goes with direction `d`.
 * I tried it with north and with east, and it works.
 */
export function markByDirection(c: Cursor, d: Direction): void {
  if (d === "north") {
    c.put("blue");
  } else if (d === "east") {
    c.put("red");
  } else if (d === "south") {
    c.put("green");
  }
}
