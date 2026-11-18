import { fromText, run, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Mark the north-east corner",
  cases: [
    {
      name: "on the example grid: 5 by 5, from (0, 0)",
      check: ({ markNorthEastCorner }) =>
        expectGrid(run(markNorthEastCorner, emptyGrid(5, 5)), fromText(`
          |   |   |   |   | @ K1 |
          |   |   |   |   |      |
          |   |   |   |   |      |
          |   |   |   |   |      |
          |   |   |   |   |      |
        `)),
    },
    {
      name: "on a smaller grid: 3 by 2",
      check: ({ markNorthEastCorner }) =>
        expectGrid(run(markNorthEastCorner, emptyGrid(3, 2)), fromText(`
          |   |   | @ K1 |
          |   |   |      |
        `)),
    },
    {
      name: "from the middle of the grid",
      check: ({ markNorthEastCorner }) => {
        const initial = fromText(`
          |   |   |   |
          |   | @ |   |
          |   |   |   |
        `);
        expectGrid(run(markNorthEastCorner, initial), fromText(`
          |   |   | @ K1 |
          |   |   |      |
          |   |   |      |
        `));
      },
    },
    {
      name: "on a grid with a single cell",
      check: ({ markNorthEastCorner }) =>
        expectGrid(run(markNorthEastCorner, emptyGrid(1, 1)), fromText("| @ K1 |")),
    },
    {
      name: "if it was already at the corner, it doesn't move and adds the mark",
      check: ({ markNorthEastCorner }) => {
        const initial = fromText(`
          |   | @ K2 |
          |   |      |
        `);
        expectGrid(run(markNorthEastCorner, initial), fromText(`
          |   | @ K3 |
          |   |      |
        `));
      },
    },
  ],
};
