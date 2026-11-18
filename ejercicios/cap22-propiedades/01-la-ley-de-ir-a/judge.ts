import fc from "fast-check";
import { toText, type Grid, type Marks, type Position, type Judge } from "rune";
import * as arb from "rune/arbitraries";
import type * as Skeleton from "./skeleton.ts";

// This judge runs your law with fast-check. First against the book's `goTo`, which has to
// satisfy it on every grid; then against versions agents wrote, each with a mistake that the
// examples written from the south-west corner don't see. Your law has to be false for each one
// on some grid.

type GoTo = Skeleton.GoTo;

/** The book's version: to the south-west corner, then east and north. */
const right: GoTo = (c, p) => {
  c.goToEdge("west");
  c.goToEdge("south");
  for (let i = 0; i < p.x; i++) c.move("east");
  for (let i = 0; i < p.y; i++) c.move("north");
};

const wrong: readonly { readonly what: string; readonly f: GoTo }[] = [
  {
    what: "assumes the cursor starts on the south-west corner",
    f: (c, p) => {
      for (let i = 0; i < p.x; i++) c.move("east");
      for (let i = 0; i < p.y; i++) c.move("north");
    },
  },
  {
    what: "counts the rows from the top, as on a screen",
    f: (c, p) => {
      c.goToEdge("west");
      c.goToEdge("north");
      for (let i = 0; i < p.x; i++) c.move("east");
      for (let i = 0; i < p.y; i++) c.move("south");
    },
  },
  {
    what: "mixes up x and y",
    f: (c, p) => {
      c.goToEdge("west");
      c.goToEdge("south");
      for (let i = 0; i < p.y; i++) c.move("east");
      for (let i = 0; i < p.x; i++) c.move("north");
    },
  },
  {
    what: "leaves a green mark where it started, \"to see where it came from\"",
    f: (c, p) => {
      c.put("green");
      right(c, p);
    },
  },
];

/** A grid of marks and a position inside it. */
const gridAndTarget: fc.Arbitrary<{ readonly g: Grid<Marks>; readonly p: Position }> = arb
  .gridOfMarks({ max: 5 })
  .chain((g) => arb.positionIn(g).map((p) => ({ g, p })));

function show(input: { readonly g: Grid<Marks>; readonly p: Position }): string {
  return `towards (${input.p.x}, ${input.p.y}), on this grid:\n\n${toText(input.g)}`;
}

/** Runs the law on generated inputs and gives back the first one where it is false, if any. */
function counterexample(law: typeof Skeleton.goToLaw, f: GoTo): { readonly g: Grid<Marks>; readonly p: Position } | undefined {
  const r = fc.check(
    fc.property(gridAndTarget, ({ g, p }) => law(f, g, p)),
    { seed: 22, numRuns: 300 },
  );
  return r.failed ? r.counterexample?.[0] : undefined;
}

export const judge: Judge<typeof Skeleton> = {
  name: "The law of goTo",
  cases: [
    {
      name: "the book's goTo satisfies your law on every grid",
      check: ({ goToLaw }) => {
        const found = counterexample(goToLaw, right);
        if (found !== undefined) throw new Error(`Your law says the book's goTo is wrong ${show(found)}`);
      },
    },
    ...wrong.map((w) => ({
      name: `your law rejects the goTo that ${w.what}`,
      check: ({ goToLaw }: typeof Skeleton) => {
        if (counterexample(goToLaw, w.f) === undefined) {
          throw new Error(`On 300 generated grids, your law didn't find anything wrong with a goTo that ${w.what}.`);
        }
      },
    })),
  ],
};
