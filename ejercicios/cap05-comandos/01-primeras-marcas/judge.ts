import { fromText, run, expectFailure, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "First marks",
  cases: [
    {
      name: "twoGreens: on an empty cell",
      check: ({ twoGreens }) => expectGrid(run(twoGreens, emptyGrid(2, 1)), fromText("| @ G2 |   |")),
    },
    {
      name: "twoGreens: on a cell that already had marks, adds to them",
      check: ({ twoGreens }) => expectGrid(run(twoGreens, fromText("| @ R1G3 |")), fromText("| @ R1G5 |")),
    },
    {
      name: "oneOfEach: one of each color, and the cursor doesn't move",
      check: ({ oneOfEach }) =>
        expectGrid(run(oneOfEach, emptyGrid(2, 2)), fromText(`
          |            |   |
          | @ B1K1R1G1 |   |
        `)),
    },
    {
      name: "blueNorthAndBack: marks the one above and comes back",
      check: ({ blueNorthAndBack }) =>
        expectGrid(run(blueNorthAndBack, emptyGrid(2, 2)), fromText(`
          | B1 |   |
          | @  |   |
        `)),
    },
    {
      name: "blueNorthAndBack: from the middle of a bigger grid",
      check: ({ blueNorthAndBack }) => {
        const initial = fromText(`
          |   |   |   |
          |   |   |   |
          |   | @ |   |
        `);
        expectGrid(run(blueNorthAndBack, initial), fromText(`
          |   |    |   |
          |   | B1 |   |
          |   | @  |   |
        `));
      },
    },
    {
      name: "stair: three black marks and the cursor on top",
      check: ({ stair }) =>
        expectGrid(run(stair, emptyGrid(3, 3)), fromText(`
          |    |      |   |
          |    | @ K1 |   |
          | K1 | K1   |   |
        `)),
    },
    {
      name: "moveOneRedEast: with a single red",
      check: ({ moveOneRedEast }) =>
        expectGrid(run(moveOneRedEast, fromText("| @ R1 |   |")), fromText("|   | @ R1 |")),
    },
    {
      name: "moveOneRedEast: with three reds and a green, only one red moves",
      check: ({ moveOneRedEast }) =>
        expectGrid(run(moveOneRedEast, fromText("| @ R3G1 | R1 |")), fromText("| R2G1 | @ R2 |")),
    },
    {
      name: "moveOneRedEast: with no reds it fails, because its precondition doesn't hold",
      check: ({ moveOneRedEast }) => expectFailure(run(moveOneRedEast, emptyGrid(2, 1)), "red"),
    },
  ],
};
