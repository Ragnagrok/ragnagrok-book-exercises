// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

import type { Cursor } from "rune";

/**
 * Draws a green stripe of three cells towards the east. The cursor stays on the last cell of
 * the stripe, ready to go on.
 */
export function greenStripe(c: Cursor): void {
  c.put("green");
  c.move("east");
  c.put("green");
  c.move("east");
  c.put("green");
}

/**
 * Draws a black stripe of three cells towards the east. The cursor stays on the last cell of
 * the stripe, ready to go on.
 */
export function blackStripe(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("east");
  c.put("black");
}

/**
 * Draws the green, black and green flag, and comes back to the starting point. After each
 * stripe, it goes back to the start of the row with `goToEdge`, which never fails.
 */
export function flag(c: Cursor): void {
  greenStripe(c);
  c.goToEdge("west");
  c.move("north");
  blackStripe(c);
  c.goToEdge("west");
  c.move("north");
  greenStripe(c);
  c.goToEdge("west");
  c.move("south");
  c.move("south");
}
