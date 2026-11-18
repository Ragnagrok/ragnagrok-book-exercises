// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
import { fromText, run, expectFailure, expectGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Go to the first red",
  cases: [
    {
      name: "the red is further along the row",
      check: ({ goToFirstRed }) =>
        expectGrid(run(goToFirstRed, fromText("| @ | B1 | R1 |   |")), fromText("|   | B1 | @ R1 |   |")),
    },
    {
      name: "if the current cell already has a red, it doesn't move",
      check: ({ goToFirstRed }) =>
        expectGrid(run(goToFirstRed, fromText("| @ R2 | R1 |")), fromText("| @ R2 | R1 |")),
    },
    {
      name: "it stops at the first red, even if there are others after it",
      check: ({ goToFirstRed }) =>
        expectGrid(run(goToFirstRed, fromText("| @ |   | R1 | R3 |")), fromText("|   |   | @ R1 | R3 |")),
    },
    {
      name: "the red is on the last cell of the row",
      check: ({ goToFirstRed }) =>
        expectGrid(run(goToFirstRed, fromText("| @ |   | R1 |")), fromText("|   |   | @ R1 |")),
    },
    {
      name: "reds to the west don't count: if there are none to the east, it fails",
      check: ({ goToFirstRed }) => expectFailure(run(goToFirstRed, fromText("| R1 | @ |   |"))),
    },
    {
      name: "on a single-cell grid with no reds, it fails",
      check: ({ goToFirstRed }) => expectFailure(run(goToFirstRed, fromText("| @ |"))),
    },
  ],
};
