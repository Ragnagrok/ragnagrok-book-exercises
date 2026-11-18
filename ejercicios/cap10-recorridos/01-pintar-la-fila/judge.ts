import { fromText, run, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Paint the row",
  cases: [
    {
      name: "a row of 5, from the west",
      check: ({ paintRow }) =>
        expectGrid(run((c) => paintRow(c, "red"), emptyGrid(5, 1)), fromText("| R1 | R1 | R1 | R1 | @ R1 |")),
    },
    {
      name: "from the middle of the row: it also paints what's to the west",
      check: ({ paintRow }) =>
        expectGrid(run((c) => paintRow(c, "green"), fromText("|   |   | @ |   |")), fromText("| G1 | G1 | G1 | @ G1 |")),
    },
    {
      name: "only the cursor's row: the others don't change",
      check: ({ paintRow }) => {
        const initial = fromText(`
          |    |   |   |
          |    | @ |   |
          | K1 |   |   |
        `);
        expectGrid(run((c) => paintRow(c, "blue"), initial), fromText(`
          |    |    |      |
          | B1 | B1 | @ B1 |
          | K1 |    |      |
        `));
      },
    },
    {
      name: "keeps the marks that were already there",
      check: ({ paintRow }) =>
        expectGrid(run((c) => paintRow(c, "red"), fromText("| @ R2 | G1 |")), fromText("| R3 | @ R1G1 |")),
    },
    {
      name: "on a grid with a single cell",
      check: ({ paintRow }) => expectGrid(run((c) => paintRow(c, "black"), emptyGrid(1, 1)), fromText("| @ K1 |")),
    },
  ],
};
