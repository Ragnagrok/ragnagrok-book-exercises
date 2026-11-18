// Chapter 31: three versions of `step` written "by agents", each with a plausible mistake put
// there on purpose. The chapter's laws (laws.ts) have to catch the three; the book's `step`
// has to pass them all.

import { at, neighborIn, update, withCursor, type Position } from "rune";
import { isFree, type Action, type Cell, type State } from "./sokoban.ts";

// #region chain
/**
 * The state after the player steps towards `d`. Pushes the boxes in front of the player, as
 * long as there is room at the end of the row.
 */
export function chainStep(s: State, d: Action): State {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  if (isFree(s, next)) return withCursor(s, next);
  // Find the end of the row of boxes.
  let end: Position | undefined = next;
  while (end !== undefined && !isFree(s, end)) {
    const cell = at(s, end);
    if (cell.kind === "wall") return s;
    end = neighborIn(s, end, d);
  }
  if (end === undefined) return s;
  const pushed = update(s, end, (c) => (c.kind === "floor" ? { ...c, box: true } : c));
  return withCursor(
    update(pushed, next, (c) => (c.kind === "floor" ? { ...c, box: false } : c)),
    next,
  );
}
// #endregion

/** Walks onto a box that is already on a target: "that one is done, there's nothing to push". */
export function walkThroughStep(s: State, d: Action): State {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  const cell = at(s, next);
  if (cell.kind === "wall") return s;
  if (!cell.box || cell.target) return withCursor(s, next);
  const beyond = neighborIn(s, next, d);
  if (beyond === undefined || !isFree(s, beyond)) return s;
  const taken = update(s, next, (): Cell => ({ kind: "floor", target: false, box: false }));
  const moved = update(taken, beyond, (c) => (c.kind === "floor" ? { ...c, box: true } : c));
  return withCursor(moved, next);
}

/** Pushes well, but rebuilds the cell the box leaves as plain floor, and the target is lost. */
export function eraseTargetStep(s: State, d: Action): State {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  const cell = at(s, next);
  if (cell.kind === "wall") return s;
  if (!cell.box) return withCursor(s, next);
  const beyond = neighborIn(s, next, d);
  if (beyond === undefined || !isFree(s, beyond)) return s;
  const taken = update(s, next, (): Cell => ({ kind: "floor", target: false, box: false }));
  const moved = update(taken, beyond, (c) => (c.kind === "floor" ? { ...c, box: true } : c));
  return withCursor(moved, next);
}
