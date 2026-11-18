// What an agent answered when we gave it the request in skeleton.ts. It has a deliberate
// mistake: the exercise is finding it (see enunciado.md).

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
 * The state after the player tries to take a step towards `d`.
 *
 * In the level's notation, "$" is a box still to be placed and "*" is a box already on its
 * target. Only a "$" gets pushed; everything else that isn't a wall can be walked on.
 */
export function step(s: State, d: Direction): State {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  const cell = at(s, next);
  if (cell.kind === "wall") return s;

  const toPlace = cell.box && !cell.target;
  if (!toPlace) return withCursor(s, next);

  const beyond = neighborIn(s, next, d);
  if (beyond === undefined || !isFree(s, beyond)) return s;
  const taken = update(s, next, (c) => (c.kind === "floor" ? { ...c, box: false } : c));
  const pushed = update(taken, beyond, (c) => (c.kind === "floor" ? { ...c, box: true } : c));
  return withCursor(pushed, next);
}
