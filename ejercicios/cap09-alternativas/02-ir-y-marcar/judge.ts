// The book's judge for this exercise.
import { fromText, run, expectFailure, expectGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

const center = fromText(`
  |   |   |   |
  |   | @ |   |
  |   |   |   |
`);

export const judge: Judge<typeof Skeleton> = {
  name: "Go and mark",
  cases: [
    {
      name: "from the center, towards the north, with blue",
      check: ({ goAndMark }) =>
        expectGrid(
          run((c) => goAndMark(c, "north", "blue"), center),
          fromText(`
            |   | @ B1 |   |
            |   |      |   |
            |   |      |   |
          `),
        ),
    },
    {
      name: "from the center, towards the west, with black",
      check: ({ goAndMark }) =>
        expectGrid(
          run((c) => goAndMark(c, "west", "black"), center),
          fromText(`
            |      |   |   |
            | @ K1 |   |   |
            |      |   |   |
          `),
        ),
    },
    {
      name: "adds the mark to the ones already on the target cell",
      check: ({ goAndMark }) => expectGrid(run((c) => goAndMark(c, "east", "red"), fromText("| @ | R1 |")), fromText("| | @ R2 |")),
    },
    {
      name: "at the edge, with no cell towards d, it fails",
      check: ({ goAndMark }) => expectFailure(run((c) => goAndMark(c, "east", "red"), fromText("|   | @ |"))),
    },
  ],
};
