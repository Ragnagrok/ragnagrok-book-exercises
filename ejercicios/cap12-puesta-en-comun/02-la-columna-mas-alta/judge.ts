import { toText, withCursor, fromText, run, expectEqual, sameGrid, sameMarks, type Cursor, type Grid, type Judge, type Marks } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** Runs the function and requires that it describe `expected`, without touching marks and ending on the west edge. */
function expectColumn(tallestColumn: (c: Cursor) => number, initial: Grid<Marks>, expected: number): void {
  let column: number | undefined;
  const r = run((c) => {
    column = tallestColumn(c);
  }, initial);
  if (r.kind !== "ok") throw new Error(`It was expected to end fine, but it ended like this: ${r.kind}.\n\n${toText(r.grid)}`);
  expectEqual("the column", column, expected);
  if (!sameGrid(withCursor(r.grid, initial.cursor), initial, sameMarks)) {
    throw new Error(`Describing the column shouldn't change the marks, and they changed.\n\nbefore:\n${toText(initial)}\n\nafter:\n${toText(r.grid)}`);
  }
  expectEqual("the column where the cursor ends (the contract says: on the west edge)", r.grid.cursor.x, 0);
}

export const judge: Judge<typeof Skeleton> = {
  name: "The tallest column",
  cases: [
    { name: "the tallest is in the middle", check: ({ tallestColumn }) => expectColumn(tallestColumn, fromText("| @ R1 | R3 | R2 |"), 1) },
    { name: "the tallest is the first", check: ({ tallestColumn }) => expectColumn(tallestColumn, fromText("| @ R3 | R1 |"), 0) },
    { name: "the tallest is the last", check: ({ tallestColumn }) => expectColumn(tallestColumn, fromText("| @ R1 | R2 | R3 |"), 2) },
    { name: "with a tie, the first of the tied ones", check: ({ tallestColumn }) => expectColumn(tallestColumn, fromText("| @ R2 |   | R2 |"), 0) },
    { name: "the cursor starts in the middle of the row", check: ({ tallestColumn }) => expectColumn(tallestColumn, fromText("| R1 | @ | R4 |"), 2) },
    { name: "a row with a single column", check: ({ tallestColumn }) => expectColumn(tallestColumn, fromText("| @ R5 |"), 0) },
  ],
};
