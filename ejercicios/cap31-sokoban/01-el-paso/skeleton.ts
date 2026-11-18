import { at, neighborIn, update, withCursor, type Direction, type Grid, type Position } from "rune";

/** A cell of the level. A box can only be on the floor. */
export type Cell =
  | { readonly kind: "wall" }
  | { readonly kind: "floor"; readonly target: boolean; readonly box: boolean };

/** The whole state of the game: the level, with the cursor where the player stands. */
export type State = Grid<Cell>;

/** Whether the player or a box can step onto `p`: it's floor and there's no box on it. */
export function isFree(s: State, p: Position): boolean {
  const cell = at(s, p);
  return cell.kind === "floor" && !cell.box;
}

/**
 * The state after the player tries to take a step towards `d`. The rules:
 *
 *   - If there's a wall in front, or the edge of the grid, nothing changes.
 *   - If the cell in front is free, the player walks onto it.
 *   - If there's a box in front, the player pushes it one cell towards `d` and takes its
 *     place, but only if the cell behind the box is free. A box never pushes another box.
 *   - Targets never move: a box that leaves a target leaves it where it was.
 *
 * It's a pure function: it describes the new state, and doesn't change the one it receives.
 * `neighborIn`, `update` and `withCursor` (imported above) are all you need from Rune.
 */
export function step(s: State, d: Direction): State {
  // to do
  return s;
}
