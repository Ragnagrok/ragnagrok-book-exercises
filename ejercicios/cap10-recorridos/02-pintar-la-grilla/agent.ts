// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

import type { Cursor, Color } from "rune";

/** Paints the whole current row, from west to east. */
function paintRow(c: Cursor, color: Color): void {
  c.goToEdge("west");
  c.put(color);
  while (c.canMove("east")) {
    c.move("east");
    c.put(color);
  }
}

/**
 * Paints the whole grid row by row, from south to north. For each row: it paints it and goes
 * up to the next one. When it's done, the cursor is on the north-east corner.
 */
export function paintGrid(c: Cursor, color: Color): void {
  c.goToEdge("south");
  while (c.canMove("north")) {
    paintRow(c, color);
    c.move("north");
  }
}
