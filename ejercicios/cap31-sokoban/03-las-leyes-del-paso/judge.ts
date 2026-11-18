import fc from "fast-check";
import { at, directions, gridOf, gridToText, map, neighborIn, positions, update, withCursor, type Direction, type Judge, type Position } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge runs your laws against versions of `step` that agents answered. The book's
// version has to satisfy them on every generated state; each of the other four has to break
// them on some state. The states are generated the same way as in the chapter (laws.ts).

type Cell = Skeleton.Cell;
type State = Skeleton.State;
type Step = Skeleton.Step;

const isFree = (s: State, p: Position): boolean => {
  const c = at(s, p);
  return c.kind === "floor" && !c.box;
};
const placeBox = (c: Cell): Cell => (c.kind === "floor" ? { ...c, box: true } : c);
const takeBox = (c: Cell): Cell => (c.kind === "floor" ? { ...c, box: false } : c);

/** The book's step. */
const right: Step = (s, d) => {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  const cell = at(s, next);
  if (cell.kind === "wall") return s;
  if (!cell.box) return withCursor(s, next);
  const beyond = neighborIn(s, next, d);
  if (beyond === undefined || !isFree(s, beyond)) return s;
  return withCursor(update(update(s, next, takeBox), beyond, placeBox), next);
};

const answers: readonly { readonly what: string; readonly step: Step }[] = [
  {
    what: "pushes the whole row of boxes in front of the player, \"as long as there is room at the end\"",
    step: (s, d) => {
      const next = neighborIn(s, s.cursor, d);
      if (next === undefined) return s;
      if (isFree(s, next)) return withCursor(s, next);
      let end: Position | undefined = next;
      while (end !== undefined && !isFree(s, end)) {
        if (at(s, end).kind === "wall") return s;
        end = neighborIn(s, end, d);
      }
      if (end === undefined) return s;
      return withCursor(update(update(s, end, placeBox), next, takeBox), next);
    },
  },
  {
    what: "walks onto a box that is already on a target, \"because that one is done\"",
    step: (s, d) => {
      const next = neighborIn(s, s.cursor, d);
      if (next === undefined) return s;
      const cell = at(s, next);
      if (cell.kind === "wall") return s;
      if (!cell.box || cell.target) return withCursor(s, next);
      const beyond = neighborIn(s, next, d);
      if (beyond === undefined || !isFree(s, beyond)) return s;
      return withCursor(update(update(s, next, takeBox), beyond, placeBox), next);
    },
  },
  {
    what: "rebuilds the cell a box leaves as plain floor, and loses the target",
    step: (s, d) => {
      const next = neighborIn(s, s.cursor, d);
      if (next === undefined) return s;
      const cell = at(s, next);
      if (cell.kind === "wall") return s;
      if (!cell.box) return withCursor(s, next);
      const beyond = neighborIn(s, next, d);
      if (beyond === undefined || !isFree(s, beyond)) return s;
      const plain: Cell = { kind: "floor", target: false, box: false };
      return withCursor(update(update(s, next, () => plain), beyond, placeBox), next);
    },
  },
  {
    what: "never changes anything, \"so that no invariant can ever break\"",
    step: (s) => s,
  },
];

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

function symbol(c: Cell): string {
  if (c.kind === "wall") return "#";
  if (c.box) return c.target ? "*" : "$";
  return c.target ? "." : "";
}

/** The state and direction where your laws fail for `step`, as text, or `undefined`. */
function counterexample(laws: typeof Skeleton.stepLaws, step: Step): string | undefined {
  const r = fc.check(fc.property(states, fc.constantFrom<Direction>(...directions), (s, d) => laws(step, s, d)), { seed: 31, numRuns: 1000 });
  if (!r.failed) return undefined;
  if (r.counterexample === null) return "(fast-check didn't keep the input)";
  const [s, d] = r.counterexample;
  return `towards the ${d}, from:\n\n${gridToText(map(s, symbol), (t) => t)}`;
}

export const judge: Judge<typeof Skeleton> = {
  name: "The laws of step",
  cases: [
    {
      name: "the book's step satisfies your laws on every state",
      check: ({ stepLaws }) => {
        const found = counterexample(stepLaws, right);
        if (found !== undefined) throw new Error(`Your laws say the book's step is wrong ${found}`);
      },
    },
    ...answers.map((x) => ({
      name: `your laws reject the step that ${x.what}`,
      check: ({ stepLaws }: typeof Skeleton) => {
        if (counterexample(stepLaws, x.step) === undefined) {
          throw new Error(`On 1000 generated states, your laws didn't find anything wrong with a step that ${x.what}.`);
        }
      },
    })),
  ],
};
