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
  name: "Count the reds in the row",
  cases: [
    {
      name: "a row with no reds: 0",
      check: ({ countRedsInRow }) => expectCount(countRedsInRow, fromText("| @ | B1 |   |"), 0),
    },
    {
      name: "a red on each cell: as many as cells",
      check: ({ countRedsInRow }) => expectCount(countRedsInRow, fromText("| @ R1 | R1 | R1 | R1 |"), 4),
    },
    {
      name: "a cell with R3 adds 3",
      check: ({ countRedsInRow }) => expectCount(countRedsInRow, fromText("| @ | R3 | R1G2 |"), 4),
    },
    {
      name: "from the middle: it also counts the ones to the west",
      check: ({ countRedsInRow }) => expectCount(countRedsInRow, fromText("| R2 |   | @ | R1 |"), 3),
    },
    {
      name: "the red on the last cell also counts",
      check: ({ countRedsInRow }) => expectCount(countRedsInRow, fromText("| @ |   |   | R5 |"), 5),
    },
    {
      name: "only the cursor's row",
      check: ({ countRedsInRow }) =>
        expectCount(countRedsInRow, fromText(`
          | R4 | R4   |
          | @  | R1   |
          | R4 | R4   |
        `), 1),
    },
    {
      name: "on a grid with a single cell",
      check: ({ countRedsInRow }) => expectCount(countRedsInRow, fromText("| @ R2 |"), 2),
    },
  ],
};
