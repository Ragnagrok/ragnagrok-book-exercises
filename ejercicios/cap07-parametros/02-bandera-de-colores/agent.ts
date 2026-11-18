// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

import type { Color } from "rune";
import type { Cursor } from "rune";

/**
 * Draws a stripe of three cells of `color` towards the east, starting on the current cell.
 * The cursor comes back to the start of the stripe.
 */
export function stripe(c: Cursor, color: Color): void {
  c.put(color);
  c.move("east");
  c.put(color);
  c.move("east");
  c.put(color);
  c.move("west");
  c.move("west");
}

/**
 * Draws a flag of three stripes with the `inner` color in the middle and the `outer` color
 * at the top and bottom. Tested with the example flag: `flag(c, "black", "green")`
 * draws green, black and green, from bottom to top.
 */
export function flag(c: Cursor, inner: Color, outer: Color): void {
  stripe(c, outer);
  c.move("north");
  stripe(c, inner);
  c.move("north");
  stripe(c, outer);
  c.move("south");
  c.move("south");
}
