// Chapter 31: the laws of `step`, and the generator of states they run on. sokoban.test.ts
// runs them with fast-check against the book's `step` and against the agents' (agents.ts).

import fc from "fast-check";
import { at, gridOf, map, neighbor, neighborIn, positions, samePosition, update, withCursor, type Direction } from "rune";
import { count, isFree, type Action, type Cell, type State } from "./sokoban.ts";

/** A rule of the game: what `step` is, whoever wrote it. */
export type Step = (s: State, d: Action) => State;

const hasBox = (c: Cell): boolean => c.kind === "floor" && c.box;

// #region generator
/** A cell: three quarters are floor (with a box and a target half the time each), one is wall. */
const cell: fc.Arbitrary<Cell> = fc.oneof(
  { weight: 3, arbitrary: fc.record({ target: fc.boolean(), box: fc.boolean() }).map((c): Cell => ({ kind: "floor", ...c })) },
  { weight: 1, arbitrary: fc.constant<Cell>({ kind: "wall" }) },
);

/**
 * A state of the game: a grid of up to 5 by 5 and the player somewhere on it. The player's
 * cell is made free floor (keeping its target), so the state is one the game can be in.
 */
export const states: fc.Arbitrary<State> = fc
  .record({
    width: fc.integer({ min: 1, max: 5 }),
    height: fc.integer({ min: 1, max: 5 }),
    cells: fc.array(cell, { minLength: 25, maxLength: 25 }),
    player: fc.nat(),
  })
  .map(({ width, height, cells, player }) => {
    const g = map(gridOf(width, height, 0), (_, p): Cell => cells[p.y * width + p.x] ?? { kind: "wall" });
    const p = positions(g)[player % (width * height)] ?? { x: 0, y: 0 };
    const under = at(g, p);
    return withCursor(update(g, p, () => ({ kind: "floor", target: under.kind === "floor" && under.target, box: false })), p);
  });
// #endregion

// #region invariants
/** The number of boxes doesn't change. */
export function keepsBoxes(step: Step, s: State, d: Direction): boolean {
  return count(step(s, d), hasBox) === count(s, hasBox);
}

/** Walls and targets don't change: what moves is the player and the boxes, never the plan. */
export function keepsThePlan(step: Step, s: State, d: Direction): boolean {
  const after = step(s, d);
  return positions(s).every((p) => {
    const a = at(s, p);
    const b = at(after, p);
    if (a.kind === "wall" || b.kind === "wall") return a.kind === b.kind;
    return a.target === b.target;
  });
}

/** The player stands on free floor: never on a wall, never on a box. */
export function playerOnFreeFloor(step: Step, s: State, d: Direction): boolean {
  const after = step(s, d);
  return isFree(after, after.cursor);
}

/** The player stays, or takes exactly one step towards `d`. */
export function oneStepAtMost(step: Step, s: State, d: Direction): boolean {
  const c = step(s, d).cursor;
  return samePosition(c, s.cursor) || samePosition(c, neighbor(s.cursor, d));
}

/** At most one box moves, and only the one in front of the player, one cell towards `d`. */
export function onlyThePushedBox(step: Step, s: State, d: Direction): boolean {
  const after = step(s, d);
  const changed = positions(s).filter((p) => hasBox(at(s, p)) !== hasBox(at(after, p)));
  if (changed.length === 0) return true;
  const pushed = after.cursor;
  const beyond = neighbor(pushed, d);
  return changed.length === 2 && changed.some((p) => samePosition(p, pushed)) && changed.some((p) => samePosition(p, beyond));
}
// #endregion

// #region meaning
/** If the cell in front is free, the player walks onto it, and nothing else changes. */
export function walksWhenFree(step: Step, s: State, d: Direction): boolean {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined || !isFree(s, next)) return true;
  const after = step(s, d);
  return samePosition(after.cursor, next) && positions(s).every((p) => sameCell(at(s, p), at(after, p)));
}

/** If there's a box in front and a free cell behind it, the player pushes it. */
export function pushesWhenItCan(step: Step, s: State, d: Direction): boolean {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined || !hasBox(at(s, next))) return true;
  const beyond = neighborIn(s, next, d);
  if (beyond === undefined || !isFree(s, beyond)) return true;
  const after = step(s, d);
  return samePosition(after.cursor, next) && hasBox(at(after, beyond)) && !hasBox(at(after, next));
}
// #endregion

function sameCell(a: Cell, b: Cell): boolean {
  if (a.kind === "wall" || b.kind === "wall") return a.kind === b.kind;
  return a.target === b.target && a.box === b.box;
}

/** Every law of `step`, by name. */
export const laws: readonly { readonly name: string; readonly law: (step: Step, s: State, d: Direction) => boolean }[] = [
  { name: "keepsBoxes", law: keepsBoxes },
  { name: "keepsThePlan", law: keepsThePlan },
  { name: "playerOnFreeFloor", law: playerOnFreeFloor },
  { name: "oneStepAtMost", law: oneStepAtMost },
  { name: "onlyThePushedBox", law: onlyThePushedBox },
  { name: "walksWhenFree", law: walksWhenFree },
  { name: "pushesWhenItCan", law: pushesWhenItCan },
];
