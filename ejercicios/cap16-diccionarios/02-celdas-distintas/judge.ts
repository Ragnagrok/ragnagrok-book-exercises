// The book's judge for "Celdas distintas". Every position of every path is written as its own
// literal, the way a real path is built: one new position per step.
import { expectEqual, type Judge, type Position } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Distinct cells",
  cases: [
    {
      name: "an empty path goes through no cell",
      check: ({ distinctCells }) => expectEqual("distinctCells([])", distinctCells([]), 0),
    },
    {
      name: "a path with no repeated cells: all of them",
      check: ({ distinctCells }) =>
        expectEqual("distinctCells([(0,0), (1,0), (1,1)])", distinctCells([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }]), 3),
    },
    {
      name: "going east and coming back: the start counts once",
      check: ({ distinctCells }) =>
        expectEqual("distinctCells([(0,0), (1,0), (0,0)])", distinctCells([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 0 }]), 2),
    },
    {
      name: "a square, back to the start",
      check: ({ distinctCells }) => {
        const square: Position[] = [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
          { x: 0, y: 1 },
          { x: 0, y: 0 },
        ];
        expectEqual("distinctCells(a square back to the start)", distinctCells(square), 4);
      },
    },
    {
      name: "(1, 2) and (2, 1) are different cells",
      check: ({ distinctCells }) => expectEqual("distinctCells([(1,2), (2,1)])", distinctCells([{ x: 1, y: 2 }, { x: 2, y: 1 }]), 2),
    },
  ],
};
