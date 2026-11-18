import type { Direction } from "rune";

/**
 * `stepsToEdge(g, d)` describes how many times the cursor of `g` can move towards `d` before
 * reaching the edge. On the edge itself, 0. It works on grids of any size, square or not.
 *
 * You don't write `stepsToEdge`: you write (or fix) its examples. Each one gives a grid as
 * text (the way `fromText` reads it), a direction, and how many steps it has to give.
 */
export interface Example {
  readonly grid: string;
  readonly direction: Direction;
  readonly expected: number;
}

/** The examples for `stepsToEdge`. */
export const examples: readonly Example[] = [
  // to do
];
