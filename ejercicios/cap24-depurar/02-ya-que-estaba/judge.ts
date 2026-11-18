// The judge of the bar chart after the fix: the reproduction, and everything the chart already
// did before the tidy-up, including the decisions of chapter 12 (ties, zeros, a bar that
// doesn't fit).
import { fromText, run, expectEqual, expectFailure, expectGrid, type Cursor, type Grid, type Judge, type Marks } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** What a function that describes a number gives, run on `g`. */
function described(f: (c: Cursor) => number, g: Grid<Marks>): number | undefined {
  let value: number | undefined;
  run((c) => {
    value = f(c);
  }, g);
  return value;
}

export const judge: Judge<typeof Skeleton> = {
  name: "The bar chart, fixed",
  cases: [
    {
      name: "the reproduction: if every datum is zero, there are no bars and no green mark",
      check: ({ chart }) =>
        expectGrid(run(chart, fromText(`
          |   |   |
          | @ |   |
        `)), fromText(`
          |   |   |
          | @ |   |
        `)),
    },
    {
      name: "chart: the example (1, 3, 2, 0)",
      check: ({ chart }) =>
        expectGrid(
          run(chart, fromText(`
            |      |    |    |   |
            |      |    |    |   |
            |      |    |    |   |
            | @ R1 | R3 | R2 |   |
          `)),
          fromText(`
            |      | B1G1 |    |   |
            |      | B1   | B1 |   |
            | B1   | B1   | B1 |   |
            | @ R1 | R3   | R2 |   |
          `),
        ),
    },
    {
      name: "chart: if two bars tie as the tallest, both get green",
      check: ({ chart }) =>
        expectGrid(
          run(chart, fromText(`
            |      |   |    |
            |      |   |    |
            | @ R2 |   | R2 |
          `)),
          fromText(`
            | B1G1 |   | B1G1 |
            | B1   |   | B1   |
            | @ R2 |   | R2   |
          `),
        ),
    },
    {
      name: "chart: a single datum of 1 is the tallest bar, and gets green",
      check: ({ chart }) =>
        expectGrid(run(chart, fromText(`
          |      |   |
          | @ R1 |   |
        `)), fromText(`
          | B1G1 |   |
          | @ R1 |   |
        `)),
    },
    {
      name: "chart: if a bar doesn't fit, it fails and says so (it isn't drawn cut off)",
      check: ({ chart }) =>
        expectFailure(
          run(chart, fromText(`
            |      |    |
            |      |    |
            | @ R1 | R3 |
          `)),
          "doesn't fit",
        ),
    },
    {
      name: "drawBar: a bar that doesn't fit fails, and says so",
      check: ({ drawBar }) =>
        expectFailure(
          run((c) => drawBar(c, 3), fromText(`
            |      |
            |      |
            | @ R3 |
          `)),
          "doesn't fit",
        ),
    },
    {
      name: "countBars and totalData didn't change",
      check: ({ countBars, totalData }) => {
        const g = fromText("| @ R1 |   | R2 |");
        expectEqual("countBars of (1, 0, 2)", described(countBars, g), 2);
        expectEqual("totalData of (1, 0, 2)", described(totalData, g), 3);
      },
    },
  ],
};
