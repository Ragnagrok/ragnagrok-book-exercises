import type { Cursor, Grid, Marks, Position } from "rune";

/**
 * `goTo(c, p)` moves the cursor to position `p` and changes nothing else.
 * Precondition: `p` is inside the grid.
 */
export type GoTo = (c: Cursor, p: Position) => void;

/**
 * The law of `goTo`: whether `goTo`, run on the grid `g` with the target `p`, does what it
 * promises. The judge calls it with many grids of every size, with the cursor anywhere, and
 * with positions `p` inside each grid.
 */
export function goToLaw(goTo: GoTo, g: Grid<Marks>, p: Position): boolean {
  // to do
  return true;
}
