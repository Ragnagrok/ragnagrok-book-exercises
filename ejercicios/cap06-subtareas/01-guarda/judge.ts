import { fromText, run, expectFailure, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// Each subtask is judged on its own, against its contract, and then the whole frieze. If a
// subtask doesn't keep its contract, the judge says so even if the frieze comes out fine.

export const judge: Judge<typeof Skeleton> = {
  name: "The frieze",
  cases: [
    {
      name: "redTile: four red marks and the cursor comes back to the corner",
      check: ({ redTile }) =>
        expectGrid(run(redTile, emptyGrid(2, 2)), fromText(`
          | R1   | R1 |
          | @ R1 | R1 |
        `)),
    },
    {
      name: "redTile: from the middle of the grid, adding to what was already there",
      check: ({ redTile }) => {
        const initial = fromText(`
          |   |    |    |
          |   | G1 |    |
          |   | @  | R2 |
          |   |    |    |
        `);
        expectGrid(run(redTile, initial), fromText(`
          |   |      |    |
          |   | R1G1 | R1 |
          |   | @ R1 | R3 |
          |   |      |    |
        `));
      },
    },
    {
      name: "blueTile: four blue marks and the cursor comes back to the corner",
      check: ({ blueTile }) =>
        expectGrid(run(blueTile, emptyGrid(3, 2)), fromText(`
          | B1   | B1 |   |
          | @ B1 | B1 |   |
        `)),
    },
    {
      name: "nextTile: two cells east, without touching marks",
      check: ({ nextTile }) => {
        const initial = fromText("| @ K1 | G1 | B1 |");
        expectGrid(run(nextTile, initial), fromText("| K1 | G1 | @ B1 |"));
      },
    },
    {
      name: "frieze: red, blue and red, on a grid that just fits",
      check: ({ frieze }) =>
        expectGrid(run(frieze, emptyGrid(6, 2)), fromText(`
          | R1 | R1 | B1 | B1 | R1   | R1 |
          | R1 | R1 | B1 | B1 | @ R1 | R1 |
        `)),
    },
    {
      name: "frieze: from the middle of a bigger grid",
      check: ({ frieze }) => {
        const initial = fromText(`
          |   |   |   |   |   |   |   |   |
          |   |   |   |   |   |   |   |   |
          |   | @ |   |   |   |   |   |   |
          |   |   |   |   |   |   |   |   |
        `);
        expectGrid(run(frieze, initial), fromText(`
          |   |    |    |    |    |      |    |   |
          |   | R1 | R1 | B1 | B1 | R1   | R1 |   |
          |   | R1 | R1 | B1 | B1 | @ R1 | R1 |   |
          |   |    |    |    |    |      |    |   |
        `));
      },
    },
    {
      name: "frieze: if there's no room for the third tile, it fails",
      check: ({ frieze }) => expectFailure(run(frieze, emptyGrid(5, 2))),
    },
  ],
};
