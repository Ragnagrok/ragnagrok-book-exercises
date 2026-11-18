import { fromText, run, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "The flag of colors",
  cases: [
    {
      name: 'stripe(c, "blue"): three blue marks and the cursor comes back',
      check: ({ stripe }) =>
        expectGrid(run((c) => stripe(c, "blue"), emptyGrid(4, 1)), fromText("| @ B1 | B1 | B1 |   |")),
    },
    {
      name: 'flag(c, "green", "black"): green at the bottom and top, black in the middle',
      check: ({ flag }) =>
        expectGrid(run((c) => flag(c, "green", "black"), emptyGrid(3, 3)), fromText(`
          | G1   | G1 | G1 |
          | K1   | K1 | K1 |
          | @ G1 | G1 | G1 |
        `)),
    },
    {
      name: 'flag(c, "red", "blue"): the first color goes outside',
      check: ({ flag }) =>
        expectGrid(run((c) => flag(c, "red", "blue"), emptyGrid(3, 3)), fromText(`
          | R1   | R1 | R1 |
          | B1   | B1 | B1 |
          | @ R1 | R1 | R1 |
        `)),
    },
    {
      name: 'flag(c, "black", "black"): with both colors equal, all black',
      check: ({ flag }) =>
        expectGrid(run((c) => flag(c, "black", "black"), emptyGrid(3, 3)), fromText(`
          | K1   | K1 | K1 |
          | K1   | K1 | K1 |
          | @ K1 | K1 | K1 |
        `)),
    },
    {
      name: "flag: from the middle of a bigger grid",
      check: ({ flag }) => {
        const initial = fromText(`
          |   |   |   |   |
          |   |   |   |   |
          |   |   |   |   |
          |   | @ |   |   |
        `);
        expectGrid(run((c) => flag(c, "green", "red"), initial), fromText(`
          |   |      |    |    |
          |   | G1   | G1 | G1 |
          |   | R1   | R1 | R1 |
          |   | @ G1 | G1 | G1 |
        `));
      },
    },
  ],
};
