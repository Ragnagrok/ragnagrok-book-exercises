import fc from "fast-check";
import { fromText, run, at, expectFailure, expectGrid, positions, emptyGrid, type Judge } from "rune";
import * as arb from "rune/arbitraries";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Square of color",
  cases: [
    {
      name: "line: marks `length` cells and leaves the cursor on the next one",
      check: ({ line }) => {
        const r = run((c) => line(c, "red", "east", 2), emptyGrid(4, 1));
        expectGrid(r, fromText("| R1 | R1 | @ |   |"));
      },
    },
    {
      name: "line: with length 0 it does nothing",
      check: ({ line }) => {
        expectGrid(run((c) => line(c, "blue", "north", 0), emptyGrid(2, 2)), emptyGrid(2, 2));
      },
    },
    {
      name: "square: size 3, red, from the corner",
      check: ({ square }) => {
        const r = run((c) => square(c, "red", 3), emptyGrid(4, 4));
        expectGrid(
          r,
          fromText(`
            |      |    |    |   |
            | R1   | R1 | R1 |   |
            | R1   |    | R1 |   |
            | @ R1 | R1 | R1 |   |
          `),
        );
      },
    },
    {
      name: "square: size 2, blue, from the middle of the grid",
      check: ({ square }) => {
        const initial = fromText(`
          |   |   |   |
          |   |   |   |
          |   | @ |   |
          |   |   |   |
        `);
        expectGrid(
          run((c) => square(c, "blue", 2), initial),
          fromText(`
            |   |      |    |
            |   | B1   | B1 |
            |   | @ B1 | B1 |
            |   |      |    |
          `),
        );
      },
    },
    {
      name: "square: of any size and color, exactly one mark on each border cell and none inside",
      check: ({ square }) => {
        fc.assert(
          fc.property(fc.integer({ min: 2, max: 6 }), arb.color, (size, color) => {
            const r = run((c) => square(c, color, size), emptyGrid(size, size));
            if (r.kind !== "ok") throw new Error(`square of size ${size} didn't end fine: ${r.kind}`);
            for (const p of positions(r.grid)) {
              const onEdge = p.x === 0 || p.y === 0 || p.x === size - 1 || p.y === size - 1;
              const amount = at(r.grid, p)[color];
              if (amount !== (onEdge ? 1 : 0)) {
                throw new Error(`size ${size}: at (${p.x}, ${p.y}) there are ${amount} ${color} marks, and there should be ${onEdge ? 1 : 0}`);
              }
            }
          }),
        );
      },
    },
    {
      name: "square: with size 1 it fails because of the size",
      check: ({ square }) => {
        expectFailure(run((c) => square(c, "green", 1), emptyGrid(3, 3)), "size");
      },
    },
  ],
};
