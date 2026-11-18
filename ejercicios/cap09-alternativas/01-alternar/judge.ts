// The book's judge for this exercise.
import { fromText, run, expectFailure, expectGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Alternate",
  cases: [
    {
      name: "a red becomes a green",
      check: ({ alternate }) => expectGrid(run(alternate, fromText("| @ R1 |")), fromText("| @ G1 |")),
    },
    {
      name: "a green becomes a red",
      check: ({ alternate }) => expectGrid(run(alternate, fromText("| @ G1 |")), fromText("| @ R1 |")),
    },
    {
      name: "with several greens, changes just one",
      check: ({ alternate }) => expectGrid(run(alternate, fromText("| @ G3 |")), fromText("| @ R1G2 |")),
    },
    {
      name: "doesn't touch marks of other colors or move the cursor",
      check: ({ alternate }) => expectGrid(run(alternate, fromText("| B2 | @ K1R2 |")), fromText("| B2 | @ K1R1G1 |")),
    },
    {
      name: "with no reds or greens, it fails",
      check: ({ alternate }) => expectFailure(run(alternate, fromText("| @ B1 |"))),
    },
    {
      name: "with reds and greens at once, it fails",
      check: ({ alternate }) => expectFailure(run(alternate, fromText("| @ R1G1 |"))),
    },
  ],
};
