import { fromText, run, expectFailure, expectGrid, emptyGrid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "The cross",
  cases: [
    {
      name: "on a 3 by 3 grid, from the center",
      check: ({ cross }) => {
        const initial = fromText(`
          |   |   |   |
          |   | @ |   |
          |   |   |   |
        `);
        expectGrid(run(cross, initial), fromText(`
          |    | R1   |    |
          | R1 | @ R1 | R1 |
          |    | R1   |    |
        `));
      },
    },
    {
      name: "on a bigger grid, far from the edges",
      check: ({ cross }) => {
        const initial = fromText(`
          |   |   |   |   |   |
          |   |   |   |   |   |
          |   |   |   | @ |   |
          |   |   |   |   |   |
        `);
        expectGrid(run(cross, initial), fromText(`
          |   |   |    |      |    |
          |   |   |    | R1   |    |
          |   |   | R1 | @ R1 | R1 |
          |   |   |    | R1   |    |
        `));
      },
    },
    {
      name: "adds to the marks that were already there, without touching the other cells",
      check: ({ cross }) => {
        const initial = fromText(`
          | G1 | R2  | G1 |
          |    | @ B1|    |
          | G1 |     | G1 |
        `);
        expectGrid(run(cross, initial), fromText(`
          | G1 | R3     | G1 |
          | R1 | @ B1R1 | R1 |
          | G1 | R1     | G1 |
        `));
      },
    },
    {
      name: "on the south edge there's no room: it fails",
      check: ({ cross }) => {
        const initial = fromText(`
          |   |   |   |
          |   | @ |   |
        `);
        expectFailure(run(cross, initial));
      },
    },
    {
      name: "on a corner there's no room: it fails",
      check: ({ cross }) => expectFailure(run(cross, emptyGrid(3, 3))),
    },
  ],
};
