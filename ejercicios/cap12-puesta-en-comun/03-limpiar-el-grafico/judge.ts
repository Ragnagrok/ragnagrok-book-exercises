// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
import { fromText, run, expectGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Clear the chart",
  cases: [
    {
      name: "the chapter's chart is left with only the data",
      check: ({ clearChart }) =>
        expectGrid(
          run(clearChart, fromText(`
            |      | B1G1 |    |   |
            |      | B1   | B1 |   |
            | B1   | B1   | B1 |   |
            | @ R1 | R3   | R2 |   |
          `)),
          fromText(`
            |      |    |    |   |
            |      |    |    |   |
            |      |    |    |   |
            | @ R1 | R3 | R2 |   |
          `),
        ),
    },
    {
      name: "a cell with several blue marks is left with none",
      check: ({ clearChart }) =>
        expectGrid(run(clearChart, fromText(`
          | B3   |
          | @ R1 |
        `)), fromText(`
          |      |
          | @ R1 |
        `)),
    },
    {
      name: "greens and blues on the data row are taken too",
      check: ({ clearChart }) =>
        expectGrid(run(clearChart, fromText("| B1R2G2 | @ |")), fromText("| @ R2 |   |")),
    },
    {
      name: "reds outside the bottom row are left too",
      check: ({ clearChart }) =>
        expectGrid(run(clearChart, fromText(`
          | B1R1 | @ |
          |      |   |
        `)), fromText(`
          | R1 |   |
          | @  |   |
        `)),
    },
    {
      name: "a grid with nothing to clear stays the same",
      check: ({ clearChart }) => expectGrid(run(clearChart, fromText("| @ R1 |")), fromText("| @ R1 |")),
    },
  ],
};
