// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

import { requires, type Cursor, type Color, type Direction } from "rune";

/**
 * Draws a line of `length` cells of `color` towards `direction`, starting on the current
 * cell. The cursor stays on the last cell of the line, ready to keep drawing.
 */
export function line(c: Cursor, color: Color, direction: Direction, length: number): void {
  for (let i = 0; i < length - 1; i++) {
    c.put(color);
    c.move(direction);
  }
  c.put(color);
}

/**
 * Draws the border of a square of `size` cells per side, with the current cell as its
 * south-west corner, and comes back to the starting point.
 */
export function square(c: Cursor, color: Color, size: number): void {
  requires(size >= 2, "the size of the square must be at least 2");
  // Four lines of `size` cells, one for each side of the square.
  line(c, color, "east", size);
  line(c, color, "north", size);
  line(c, color, "west", size);
  line(c, color, "south", size);
}
