import { toText, withCursor, fromText, run, expectEqual, sameGrid, sameMarks, type Cursor, type Judge, type Grid, type Marks } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** Runs the function on `initial` and requires that it describe `expected` without changing any mark. */
function expectCount(countFn: (c: Cursor) => number, initial: Grid<Marks>, expected: number): void {
  let tally: number | undefined;
  const r = run((c) => {
    tally = countFn(c);
  }, initial);
  if (r.kind !== "ok") throw new Error(`It was expected to end fine, but it ended like this: ${r.kind}.\n\n${toText(r.grid)}`);
  expectEqual("the count", tally, expected);
  // Only the marks matter: the cursor may end on any cell.
  if (!sameGrid(withCursor(r.grid, initial.cursor), initial, sameMarks)) {
    throw new Error(`Counting shouldn't change the marks, and they changed.\n\nbefore:\n${toText(initial)}\n\nafter:\n${toText(r.grid)}`);
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "Count the reds in the grid",
  cases: [
    {
      name: "a grid with no reds: 0",
      check: ({ countRedsInGrid }) =>
        expectCount(countRedsInGrid, fromText(`
          |   | B1 |
          | @ |    |
        `), 0),
    },
    {
      name: "a single row",
      check: ({ countRedsInGrid }) => expectCount(countRedsInGrid, fromText("| @ R1 | R2 |   |"), 3),
    },
    {
      name: "reds only in the top row",
      check: ({ countRedsInGrid }) =>
        expectCount(countRedsInGrid, fromText(`
          | R1 | R1 |
          | @  |    |
        `), 2),
    },
    {
      name: "reds only in the bottom row",
      check: ({ countRedsInGrid }) =>
        expectCount(countRedsInGrid, fromText(`
          | @  |    |
          | R2 | R1 |
        `), 3),
    },
    {
      name: "reds in several rows: they all add up",
      check: ({ countRedsInGrid }) =>
        expectCount(countRedsInGrid, fromText(`
          | R1 |      |    |
          |    | @ R3 |    |
          | R2 |      | R1 |
        `), 7),
    },
    {
      name: "on a grid with a single cell",
      check: ({ countRedsInGrid }) => expectCount(countRedsInGrid, fromText("| @ R4 |"), 4),
    },
  ],
};
