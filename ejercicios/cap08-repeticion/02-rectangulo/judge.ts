// The book's judge for this exercise.
import { fromText, run, expectFailure, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Rectangle",
  cases: [
    {
      name: "row: of 3, with room to spare, and comes back",
      check: ({ row }) => expectGrid(run((c) => row(c, "red", 3), emptyGrid(5, 1)), fromText("| @ R1 | R1 | R1 |   |   |")),
    },
    {
      name: "row: of 3, right up to the east edge",
      check: ({ row }) => expectGrid(run((c) => row(c, "blue", 3), emptyGrid(3, 1)), fromText("| @ B1 | B1 | B1 |")),
    },
    {
      name: "row: of 1 marks only the current one",
      check: ({ row }) => expectGrid(run((c) => row(c, "green", 1), emptyGrid(2, 1)), fromText("| @ G1 |   |")),
    },
    {
      name: "rectangle: 3 by 2, from the corner, with room to spare",
      check: ({ rectangle }) =>
        expectGrid(
          run((c) => rectangle(c, "red", 3, 2), emptyGrid(4, 3)),
          fromText(`
            |      |    |    |   |
            | R1   | R1 | R1 |   |
            | @ R1 | R1 | R1 |   |
          `),
        ),
    },
    {
      name: "rectangle: that fills the whole grid",
      check: ({ rectangle }) =>
        expectGrid(
          run((c) => rectangle(c, "black", 2, 3), emptyGrid(2, 3)),
          fromText(`
            | K1   | K1 |
            | K1   | K1 |
            | @ K1 | K1 |
          `),
        ),
    },
    {
      name: "rectangle: from the middle of the grid",
      check: ({ rectangle }) => {
        const initial = fromText(`
          |   |   |   |   |
          |   | @ |   |   |
          |   |   |   |   |
        `);
        expectGrid(
          run((c) => rectangle(c, "green", 2, 2), initial),
          fromText(`
            |   | G1   | G1 |   |
            |   | @ G1 | G1 |   |
            |   |      |    |   |
          `),
        );
      },
    },
    {
      name: "rectangle: adds a mark to the ones already there",
      check: ({ rectangle }) =>
        expectGrid(run((c) => rectangle(c, "red", 2, 1), fromText("| @ B2 | R1 |")), fromText("| @ B2R1 | R2 |")),
    },
    {
      name: "rectangle: if it doesn't fit, it fails",
      check: ({ rectangle }) => expectFailure(run((c) => rectangle(c, "red", 3, 1), emptyGrid(2, 1)), "east"),
    },
  ],
};
