import { fromText, run, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "The flag",
  cases: [
    {
      name: "flag: on the example grid, 3 by 3 from (0, 0)",
      check: ({ flag }) =>
        expectGrid(run(flag, emptyGrid(3, 3)), fromText(`
          | G1   | G1 | G1 |
          | K1   | K1 | K1 |
          | @ G1 | G1 | G1 |
        `)),
    },
    {
      name: "greenStripe: three green marks and the cursor comes back to the start",
      check: ({ greenStripe }) =>
        expectGrid(run(greenStripe, emptyGrid(4, 1)), fromText("| @ G1 | G1 | G1 |   |")),
    },
    {
      name: "blackStripe: three black marks and the cursor comes back to the start",
      check: ({ blackStripe }) =>
        expectGrid(run(blackStripe, emptyGrid(3, 1)), fromText("| @ K1 | K1 | K1 |")),
    },
    {
      name: "flag: from the middle of a bigger grid",
      check: ({ flag }) => {
        const initial = fromText(`
          |   |   |   |   |   |
          |   |   |   |   |   |
          |   |   |   |   |   |
          |   |   | @ |   |   |
          |   |   |   |   |   |
        `);
        expectGrid(run(flag, initial), fromText(`
          |   |   |      |    |    |
          |   |   | G1   | G1 | G1 |
          |   |   | K1   | K1 | K1 |
          |   |   | @ G1 | G1 | G1 |
          |   |   |      |    |    |
        `));
      },
    },
    {
      name: "flag: adding to the marks that were already there",
      check: ({ flag }) => {
        const initial = fromText(`
          |   |    |    |
          |   | G2 |    |
          | @ |    |    |
        `);
        expectGrid(run(flag, initial), fromText(`
          | G1   | G1   | G1 |
          | K1   | K1G2 | K1 |
          | @ G1 | G1   | G1 |
        `));
      },
    },
  ],
};
