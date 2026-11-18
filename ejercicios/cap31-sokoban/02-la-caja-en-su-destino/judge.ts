import fc from "fast-check";
import { at, directions, gridOf, gridToText, map, neighbor, positions, sameGrid, samePosition, sideBySide, update, withCursor, type Direction, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The judge of `step`: one case per rule, with levels written by hand, and then the invariants
// of the game, checked with fast-check on many generated states.

type Cell = Skeleton.Cell;
type State = Skeleton.State;
type Step = (s: State, d: Direction) => State;

/**
 * A small level, written in the usual notation (# wall, space floor, . target, $ box, * box on
 * a target, @ player, + player on a target). The first row is the northernmost one.
 */
function level(...rows: readonly string[]): State {
  const height = rows.length;
  const width = Math.max(...rows.map((r) => r.length));
  let s: State = gridOf<Cell>(width, height, { kind: "floor", target: false, box: false });
  rows.forEach((row, i) => {
    [...row].forEach((ch, x) => {
      const p = { x, y: height - 1 - i };
      const target = ch === "." || ch === "*" || ch === "+";
      const box = ch === "$" || ch === "*";
      s = update(s, p, (): Cell => (ch === "#" ? { kind: "wall" } : { kind: "floor", target, box }));
      if (ch === "@" || ch === "+") s = withCursor(s, p);
    });
  });
  return s;
}

function symbol(c: Cell): string {
  if (c.kind === "wall") return "#";
  if (c.box) return c.target ? "*" : "$";
  return c.target ? "." : "";
}

const show = (s: State): string => gridToText(map(s, symbol), (t) => t);

/** Requires that `step(before, d)` is `after`, showing both grids if it isn't. */
function expectStep(step: Step, before: State, d: Direction, after: State): void {
  const actual = step(before, d);
  if (!sameGrid(actual, after)) {
    throw new Error(`From this level, towards the ${d}:\n\n${show(before)}\n\n${sideBySide(show(after), show(actual))}`);
  }
}

// The generated states: up to 5 by 5, with the player on free floor.
const cell: fc.Arbitrary<Cell> = fc.oneof(
  { weight: 3, arbitrary: fc.record({ target: fc.boolean(), box: fc.boolean() }).map((c): Cell => ({ kind: "floor", ...c })) },
  { weight: 1, arbitrary: fc.constant<Cell>({ kind: "wall" }) },
);
const states: fc.Arbitrary<State> = fc
  .record({ width: fc.integer({ min: 1, max: 5 }), height: fc.integer({ min: 1, max: 5 }), cells: fc.array(cell, { minLength: 25, maxLength: 25 }), player: fc.nat() })
  .map(({ width, height, cells, player }) => {
    const g = map(gridOf(width, height, 0), (_, p): Cell => cells[p.y * width + p.x] ?? { kind: "wall" });
    const p = positions(g)[player % (width * height)] ?? { x: 0, y: 0 };
    const under = at(g, p);
    return withCursor(update(g, p, (): Cell => ({ kind: "floor", target: under.kind === "floor" && under.target, box: false })), p);
  });

const hasBox = (c: Cell): boolean => c.kind === "floor" && c.box;
const boxes = (s: State): number => positions(s).filter((p) => hasBox(at(s, p))).length;

/** Requires that `law` holds for `step` on 500 generated states and directions. */
function always(step: Step, what: string, law: (s: State, after: State, d: Direction) => boolean): void {
  const r = fc.check(
    fc.property(states, fc.constantFrom(...directions), (s, d) => law(s, step(s, d), d)),
    { seed: 31, numRuns: 500 },
  );
  if (r.failed && r.counterexample !== null) {
    const [s, d] = r.counterexample;
    throw new Error(`It isn't true that ${what}. From this level, towards the ${d}:\n\n${sideBySide(show(s), show(step(s, d)), ["before", "after"])}`);
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "Sokoban's step",
  cases: [
    { name: "walks onto the floor", check: ({ step }) => expectStep(step, level("#####", "#@ .#", "# $ #", "#####"), "east", level("#####", "# @.#", "# $ #", "#####")) },
    { name: "walks onto a target", check: ({ step }) => expectStep(step, level("####", "#@.#", "#$ #", "####"), "east", level("####", "# +#", "#$ #", "####")) },
    { name: "doesn't walk into a wall", check: ({ step }) => expectStep(step, level("#####", "#@$.#", "#####"), "west", level("#####", "#@$.#", "#####")) },
    { name: "doesn't leave the grid: the edge is like a wall", check: ({ step }) => expectStep(step, level("@$."), "west", level("@$.")) },
    { name: "pushes a box onto the floor", check: ({ step }) => expectStep(step, level("@$ ."), "east", level(" @$.")) },
    { name: "pushes a box onto a target", check: ({ step }) => expectStep(step, level("@$."), "east", level(" @*")) },
    { name: "pushes a box off a target, and the target stays", check: ({ step }) => expectStep(step, level("@* ."), "east", level(" +$.")) },
    { name: "doesn't push a box into a wall", check: ({ step }) => expectStep(step, level("@$#."), "east", level("@$#.")) },
    { name: "doesn't push a box off the grid", check: ({ step }) => expectStep(step, level(".@$"), "east", level(".@$")) },
    { name: "doesn't push two boxes", check: ({ step }) => expectStep(step, level("@$$ .."), "east", level("@$$ ..")) },
    { name: "pushes towards the north, where y grows", check: ({ step }) => expectStep(step, level(".", " ", "$", "@"), "north", level(".", "$", "@", " ")) },
    {
      name: "the number of boxes never changes",
      check: ({ step }) => always(step, "the number of boxes stays the same", (s, after) => boxes(after) === boxes(s)),
    },
    {
      name: "walls and targets never change",
      check: ({ step }) =>
        always(step, "walls and targets stay where they were", (s, after) =>
          positions(s).every((p) => {
            const a = at(s, p);
            const b = at(after, p);
            return a.kind === "wall" || b.kind === "wall" ? a.kind === b.kind : a.target === b.target;
          }),
        ),
    },
    {
      name: "the player never stands on a wall or on a box",
      check: ({ step }) => always(step, "the player ends on free floor", (_, after) => { const c = at(after, after.cursor); return c.kind === "floor" && !c.box; }),
    },
    {
      name: "the player stays, or takes one step towards the direction",
      check: ({ step }) => always(step, "the player moves at most one cell, towards the direction", (s, after, d) => samePosition(after.cursor, s.cursor) || samePosition(after.cursor, neighbor(s.cursor, d))),
    },
    {
      name: "only the box in front of the player moves, one cell",
      check: ({ step }) =>
        always(step, "at most the box in front of the player moves", (s, after, d) => {
          const changed = positions(s).filter((p) => hasBox(at(s, p)) !== hasBox(at(after, p)));
          if (changed.length === 0) return true;
          const beyond = neighbor(after.cursor, d);
          return changed.length === 2 && changed.some((p) => samePosition(p, after.cursor)) && changed.some((p) => samePosition(p, beyond));
        }),
    },
  ],
};
