// The bar chart's judge. Each case says what has to be true; several cases are
// decisions the request didn't make (ties, zero data) and that this judge makes.
import { toText, withCursor, fromText, run, expectFailure, expectGrid, expectEqual, sameGrid, sameMarks, type Cursor, type Grid, type Judge, type Marks } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** Runs `maxHeight` and requires that it describe `expected`, without touching marks and ending on the west edge. */
function expectHeight(maxHeight: (c: Cursor) => number, initial: Grid<Marks>, expected: number): void {
  let height: number | undefined;
  const r = run((c) => {
    height = maxHeight(c);
  }, initial);
  if (r.kind !== "ok") throw new Error(`It was expected to end fine, but it ended like this: ${r.kind}.\n\n${toText(r.grid)}`);
  expectEqual("the maximum height", height, expected);
  if (!sameGrid(withCursor(r.grid, initial.cursor), initial, sameMarks)) {
    throw new Error(`Describing the height shouldn't change the marks, and they changed.\n\nbefore:\n${toText(initial)}\n\nafter:\n${toText(r.grid)}`);
  }
  expectEqual("the column where the cursor ends (the contract says: on the west edge)", r.grid.cursor.x, 0);
  expectEqual("the row where the cursor ends (the contract says: on the data row)", r.grid.cursor.y, initial.cursor.y);
}

export const judge: Judge<typeof Skeleton> = {
  name: "Bar chart",
  cases: [
    {
      name: "maxHeight: the tallest datum is in the middle",
      check: ({ maxHeight }) => expectHeight(maxHeight, fromText("| @ R1 | R3 | R2 |"), 3),
    },
    {
      name: "maxHeight: the tallest datum is in the last column",
      check: ({ maxHeight }) => expectHeight(maxHeight, fromText("| @ R1 |   | R2 |"), 2),
    },
    {
      name: "maxHeight: a row with a single column",
      check: ({ maxHeight }) => expectHeight(maxHeight, fromText("| @ R2 |"), 2),
    },
    {
      name: "drawBar: a bar of 2, and the cursor comes back to the datum's cell",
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
      name: "drawBar: a bar of 0 draws nothing",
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
      name: "drawBar: a bar that doesn't fit in the grid fails",
      check: ({ drawBar }) =>
        expectFailure(run((c) => drawBar(c, 3), fromText(`
          |      |
          |      |
          | @ R3 |
        `))),
    },
    {
      name: "chart: the chapter's example (1, 3, 2, 0)",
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
      name: "chart: the tallest bar is the last one",
      check: ({ chart }) =>
        expectGrid(
          run(chart, fromText(`
            |      |   |    |
            |      |   |    |
            | @ R1 |   | R2 |
          `)),
          fromText(`
            |      |   | B1G1 |
            | B1   |   | B1   |
            | @ R1 |   | R2   |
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
        expectFailure(run(chart, fromText(`
          |      |    |
          |      |    |
          | @ R1 | R3 |
        `))),
    },
  ],
};
