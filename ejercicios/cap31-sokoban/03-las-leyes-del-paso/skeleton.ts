import { at, neighbor, neighborIn, positions, samePosition, type Direction, type Grid, type Position } from "rune";

/** A cell of the level. A box can only be on the floor. */
export type Cell =
  | { readonly kind: "wall" }
  | { readonly kind: "floor"; readonly target: boolean; readonly box: boolean };

/** The whole state of the game: the level, with the cursor where the player stands. */
export type State = Grid<Cell>;

/** A version of the rule of the game, whoever wrote it. */
export type Step = (s: State, d: Direction) => State;

/** Whether the player or a box can step onto `p`: it's floor and there's no box on it. */
export function isFree(s: State, p: Position): boolean {
  const cell = at(s, p);
  return cell.kind === "floor" && !cell.box;
}

/**
 * The laws of `step`: whether `step` behaves as the request says from the state `s` towards
 * `d`. The judge calls it with many generated states (up to 5 by 5, with walls, boxes and
 * targets anywhere, and the player on free floor) and every direction. The request:
 *
 *   - If there's a wall in front, or the edge of the grid, nothing changes.
 *   - If the cell in front is free, the player walks onto it.
 *   - If there's a box in front, the player pushes it one cell towards `d` and takes its place,
 *     but only if the cell behind the box is free. A box never pushes another box.
 *   - Targets never move: a box that leaves a target leaves it where it was.
 *
 * `at`, `neighbor`, `neighborIn`, `positions` and `samePosition` (imported above) are useful.
 */
export function stepLaws(step: Step, s: State, d: Direction): boolean {
  // to do
  return true;
}
