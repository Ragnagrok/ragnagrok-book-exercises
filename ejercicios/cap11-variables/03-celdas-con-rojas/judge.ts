// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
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
  name: "Cells with reds",
  cases: [
    {
      name: "a row with no reds: 0",
      check: ({ cellsWithRed }) => expectCount(cellsWithRed, fromText("| @ | G1 |   |"), 0),
    },
    {
      name: "two cells with one red each: 2",
      check: ({ cellsWithRed }) => expectCount(cellsWithRed, fromText("| @ R1 |   | R1 |"), 2),
    },
    {
      name: "a cell with R3 is a single cell: 1",
      check: ({ cellsWithRed }) => expectCount(cellsWithRed, fromText("| @ | R3 |   |"), 1),
    },
    {
      name: "from the middle: it also counts the cells to the west",
      check: ({ cellsWithRed }) => expectCount(cellsWithRed, fromText("| R1 | @ | R1 |"), 2),
    },
    {
      name: "only the cursor's row",
      check: ({ cellsWithRed }) =>
        expectCount(cellsWithRed, fromText(`
          | R1 | R1   |
          | @  |      |
        `), 0),
    },
    {
      name: "on a single-cell grid with R2: 1",
      check: ({ cellsWithRed }) => expectCount(cellsWithRed, fromText("| @ R2 |"), 1),
    },
  ],
};
