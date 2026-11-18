import { fromText, run, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Paint the grid",
  cases: [
    {
      name: "a 3 by 2 grid, from (0, 0)",
      check: ({ paintGrid }) =>
        expectGrid(run((c) => paintGrid(c, "red"), emptyGrid(3, 2)), fromText(`
          | R1 | R1 | @ R1 |
          | R1 | R1 | R1   |
        `)),
    },
    {
      name: "from the middle of a 3 by 3 grid",
      check: ({ paintGrid }) => {
        const initial = fromText(`
          |   |   |   |
          |   | @ |   |
          |   |   |   |
        `);
        expectGrid(run((c) => paintGrid(c, "blue"), initial), fromText(`
          | B1 | B1 | @ B1 |
          | B1 | B1 | B1   |
          | B1 | B1 | B1   |
        `));
      },
    },
    {
      name: "a grid with a single row",
      check: ({ paintGrid }) =>
        expectGrid(run((c) => paintGrid(c, "green"), emptyGrid(4, 1)), fromText("| G1 | G1 | G1 | @ G1 |")),
    },
    {
      name: "a grid with a single cell",
      check: ({ paintGrid }) => expectGrid(run((c) => paintGrid(c, "black"), emptyGrid(1, 1)), fromText("| @ K1 |")),
    },
    {
      name: "keeps the marks that were already there",
      check: ({ paintGrid }) => {
        const initial = fromText(`
          | G2 |    |
          | @  | K1 |
        `);
        expectGrid(run((c) => paintGrid(c, "red"), initial), fromText(`
          | R1G2 | @ R1 |
          | R1   | K1R1 |
        `));
      },
    },
  ],
};
