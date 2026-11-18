// Chapter 21's running example: how many moves the cursor has before reaching the edge.
// The book's version and the one an agent wrote, which mixes up the width and the height.

import type { Direction, Grid } from "rune";

// #region steps-to-edge
/**
 * How many times the cursor of `g` can move towards `d` before reaching the edge.
 * On the edge itself, 0.
 */
export function stepsToEdge<T>(g: Grid<T>, d: Direction): number {
  switch (d) {
    case "north":
      return g.height - 1 - g.cursor.y;
    case "south":
      return g.cursor.y;
    case "east":
      return g.width - 1 - g.cursor.x;
    case "west":
      return g.cursor.x;
  }
}
// #endregion

// #region agent-steps
/** The agent's version. Spot the difference with the book's before reading on. */
export function agentStepsToEdge<T>(g: Grid<T>, d: Direction): number {
  switch (d) {
    case "north":
      return g.width - 1 - g.cursor.y;
    case "south":
      return g.cursor.y;
    case "east":
      return g.width - 1 - g.cursor.x;
    case "west":
      return g.cursor.x;
  }
}
// #endregion
