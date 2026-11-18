// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
import { fromText, run, expectFailure, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Green to the east",
  cases: [
    {
      name: "on an empty grid: marks the one to the east and the cursor comes back",
      check: ({ greenToTheEast }) => expectGrid(run(greenToTheEast, emptyGrid(3, 1)), fromText("| @ | G1 |   |")),
    },
    {
      name: "doesn't touch the current cell, even if it has marks",
      check: ({ greenToTheEast }) => expectGrid(run(greenToTheEast, fromText("| @ R2 |   |")), fromText("| @ R2 | G1 |")),
    },
    {
      name: "if the one to the east already had marks, adds a green and leaves the rest",
      check: ({ greenToTheEast }) => expectGrid(run(greenToTheEast, fromText("| @ | B1G2 |")), fromText("| @ | B1G3 |")),
    },
    {
      name: "from another row and another column",
      check: ({ greenToTheEast }) => {
        const initial = fromText(`
          |   | @ |   |
          |   |   |   |
        `);
        expectGrid(run(greenToTheEast, initial), fromText(`
          |   | @ | G1 |
          |   |   |    |
        `));
      },
    },
    {
      name: "with no cell to the east it fails, because the precondition doesn't hold",
      check: ({ greenToTheEast }) => expectFailure(run(greenToTheEast, fromText("|   | @ |")), "east"),
    },
  ],
};
