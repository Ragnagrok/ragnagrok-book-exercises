// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
import { fromText, run, expectFailure, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Put several",
  cases: [
    {
      name: "puts 3 red marks",
      check: ({ putSeveral }) => expectGrid(run((c) => putSeveral(c, "red", 3), emptyGrid(1, 1)), fromText("| @ R3 |")),
    },
    {
      name: "with 1, puts just one",
      check: ({ putSeveral }) => expectGrid(run((c) => putSeveral(c, "blue", 1), emptyGrid(1, 1)), fromText("| @ B1 |")),
    },
    {
      name: "with 0, puts nothing (and doesn't fail)",
      check: ({ putSeveral }) => expectGrid(run((c) => putSeveral(c, "green", 0), emptyGrid(1, 1)), emptyGrid(1, 1)),
    },
    {
      name: "adds to the marks already there, of that color and others",
      check: ({ putSeveral }) => expectGrid(run((c) => putSeveral(c, "red", 2), fromText("| @ K1R1 |")), fromText("| @ K1R3 |")),
    },
    {
      name: "doesn't move the cursor",
      check: ({ putSeveral }) => {
        const initial = fromText("|   | @ |   |");
        expectGrid(run((c) => putSeveral(c, "black", 2), initial), fromText("|   | @ K2 |   |"));
      },
    },
    {
      name: "with a negative amount it fails",
      check: ({ putSeveral }) => expectFailure(run((c) => putSeveral(c, "red", -1), emptyGrid(1, 1)), "amount"),
    },
    {
      name: "with an amount that isn't whole it fails",
      check: ({ putSeveral }) => expectFailure(run((c) => putSeveral(c, "red", 2.5), emptyGrid(1, 1)), "amount"),
    },
  ],
};
