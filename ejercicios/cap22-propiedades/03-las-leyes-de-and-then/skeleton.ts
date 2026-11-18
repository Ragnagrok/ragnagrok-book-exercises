import type { Cursor, Grid, Marks } from "rune";

/** A program for the cursor, as a value: something `run` can run. */
export type Program = (c: Cursor) => void;

/**
 * A way of putting two programs one after the other. The request:
 *
 *   `andThen(first, second)` is the program that does `first` and, from where `first` left the
 *   grid, does `second`. If `first` fails, `andThen(first, second)` fails with the same reason,
 *   and `second` doesn't run.
 */
export type AndThen = (first: Program, second: Program) => Program;

/**
 * The laws of `andThen`: whether `andThen` behaves as the request says on the programs `a`, `b`
 * and `c` and the grid `g`. The judge calls it with many short programs (moves, puts and
 * takes, which sometimes fail) and many grids. You don't have to use all three programs.
 */
export function andThenLaws(andThen: AndThen, a: Program, b: Program, c: Program, g: Grid<Marks>): boolean {
  // to do
  return true;
}
