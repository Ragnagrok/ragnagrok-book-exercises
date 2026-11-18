// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
import { fromText, run, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Mark by direction",
  cases: [
    {
      name: "north: a blue",
      check: ({ markByDirection }) => expectGrid(run((c) => markByDirection(c, "north"), emptyGrid(1, 1)), fromText("| @ B1 |")),
    },
    {
      name: "east: a red",
      check: ({ markByDirection }) => expectGrid(run((c) => markByDirection(c, "east"), emptyGrid(1, 1)), fromText("| @ R1 |")),
    },
    {
      name: "south: a green",
      check: ({ markByDirection }) => expectGrid(run((c) => markByDirection(c, "south"), emptyGrid(1, 1)), fromText("| @ G1 |")),
    },
    {
      name: "west: a black",
      check: ({ markByDirection }) => expectGrid(run((c) => markByDirection(c, "west"), emptyGrid(1, 1)), fromText("| @ K1 |")),
    },
    {
      name: "adds to the marks already there and doesn't move the cursor",
      check: ({ markByDirection }) => expectGrid(run((c) => markByDirection(c, "east"), fromText("| | @ R1G1 | |")), fromText("| | @ R2G1 | |")),
    },
  ],
};
