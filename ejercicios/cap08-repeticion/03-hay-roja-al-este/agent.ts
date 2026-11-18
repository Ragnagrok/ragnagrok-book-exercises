// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md).

import type { Cursor } from "rune";

/** Looks at whether the cell to the east has a red mark. */
export function redToTheEast(c: Cursor): boolean {
  c.move("east");
  return c.hasMarks("red");
}
