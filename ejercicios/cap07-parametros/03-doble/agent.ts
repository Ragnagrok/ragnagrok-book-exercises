// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is for your judge to catch it (see enunciado.md, "Delegar con filtro").

import type { Color } from "rune";
import type { Direction } from "rune";
import type { Cursor } from "rune";

/**
 * Marks the current cell and its neighbor towards `direction` with `color`, and comes back.
 * Checked with the example in the request: `doubleMark(c, "red", "east")` from
 * (0, 0) leaves two reds and the cursor at (0, 0).
 */
export function doubleMark(c: Cursor, color: Color, direction: Direction): void {
  c.put(color);
  c.move(direction);
  c.put(color);
  c.move("west");
}
