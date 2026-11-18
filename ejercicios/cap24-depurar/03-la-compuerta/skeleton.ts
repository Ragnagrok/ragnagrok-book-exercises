import type { Cursor } from "rune";

/** A bar chart: the `chart` procedure of chapter 12 (and of the demo of chapter 24). */
export type Chart = (c: Cursor) => void;

/**
 * Your regression test for the report "with every datum at zero, the chart puts green marks on
 * the data row". It throws an Error if `chart` is wrong, and does nothing if it's right.
 *
 * The gate is going to use it to decide whether an agent's fix is done: it has to fail without
 * the fix, pass with a right fix, and catch the fixes that make the report go away by breaking
 * something else.
 */
export function regression(chart: Chart): void {
  // to do
}
