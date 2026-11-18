// What an agent answered from the problem statement. It has a deliberate mistake: the
// exercise is to see whether your cases would have caught it (see enunciado.md, step 4).

import type { Color, Cursor } from "rune";

/** Puts `amount` marks of `color` on the current cell. */
export function putSeveral(c: Cursor, color: Color, amount: number): void {
  for (let i = 0; i < amount; i++) {
    c.put(color);
  }
}
