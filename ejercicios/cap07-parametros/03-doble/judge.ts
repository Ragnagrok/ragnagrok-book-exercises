import { fromText, run, expectFailure, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The book's judge. Write your own on paper before reading this one (see enunciado.md).

export const judge: Judge<typeof Skeleton> = {
  name: "The double mark",
  cases: [
    {
      name: "the example in the request: red towards the east, from (0, 0)",
      check: ({ doubleMark }) =>
        expectGrid(run((c) => doubleMark(c, "red", "east"), emptyGrid(3, 1)), fromText("| @ R1 | R1 |   |")),
    },
    {
      name: "another color: blue towards the east",
      check: ({ doubleMark }) =>
        expectGrid(run((c) => doubleMark(c, "blue", "east"), emptyGrid(2, 1)), fromText("| @ B1 | B1 |")),
    },
    {
      name: "towards the north: the cursor comes back to the current cell",
      check: ({ doubleMark }) =>
        expectGrid(run((c) => doubleMark(c, "green", "north"), emptyGrid(2, 2)), fromText(`
          | G1   |   |
          | @ G1 |   |
        `)),
    },
    {
      name: "towards the west, from column 1",
      check: ({ doubleMark }) => {
        const initial = fromText("|   | @ |   |");
        expectGrid(run((c) => doubleMark(c, "black", "west"), initial), fromText("| K1 | @ K1 |   |"));
      },
    },
    {
      name: "towards the south, adding to what was already there",
      check: ({ doubleMark }) => {
        const initial = fromText(`
          | @ R1 |
          | R2   |
        `);
        expectGrid(run((c) => doubleMark(c, "red", "south"), initial), fromText(`
          | @ R2 |
          | R3   |
        `));
      },
    },
    {
      name: "with no cell towards the requested direction: it fails",
      check: ({ doubleMark }) => expectFailure(run((c) => doubleMark(c, "red", "south"), emptyGrid(2, 2))),
    },
  ],
};
