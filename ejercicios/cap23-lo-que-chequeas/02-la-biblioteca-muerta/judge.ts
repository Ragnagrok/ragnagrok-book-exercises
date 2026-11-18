// The judge of the bar chart as a library. The agent was checked only through `chart`, the way
// the article's agents were checked only through the demo. This judge also looks through the
// other window: `drawBar` on its own, as the programs that use the library will call it.
import { fromText, run, expectFailure, expectGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "The bar chart, as a library",
  cases: [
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
      name: "chart: if every datum is zero, there are no bars and no green mark",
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
      name: "chart: if a bar doesn't fit, it fails (it isn't drawn cut off)",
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
      name: "drawBar on its own: a bar of 2, and the cursor comes back to where it started",
      check: ({ drawBar }) =>
        expectGrid(
          run((c) => drawBar(c, 2), fromText(`
            |      |
            |      |
            | @ R2 |
          `)),
          fromText(`
            | B1   |
            | B1   |
            | @ R2 |
          `),
        ),
    },
    {
      name: "drawBar on its own: from a cell that isn't on the bottom row",
      check: ({ drawBar }) =>
        expectGrid(
          run((c) => drawBar(c, 1), fromText(`
            |   |   |
            |   | @ |
            |   |   |
          `)),
          fromText(`
            |   | B1 |
            |   | @  |
            |   |    |
          `),
        ),
    },
    {
      name: "drawBar on its own: a bar of 0 draws nothing",
      check: ({ drawBar }) =>
        expectGrid(run((c) => drawBar(c, 0), fromText(`
          |   |
          | @ |
        `)), fromText(`
          |   |
          | @ |
        `)),
    },
    {
      name: "drawBar on its own: a bar that doesn't fit fails, and says so",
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
  ],
};
