// What an agent answered. It has a deliberate mistake: find it with the judge (see enunciado.md).
import type { Position } from "rune";

/**
 * Counts the different cells of the path. A Set keeps each element once, so the repeated cells
 * count once. Tested: a path that goes back to its start counts its start once.
 */
export function distinctCells(path: readonly Position[]): number {
  return new Set(path).size;
}
