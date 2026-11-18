import { inside, expectEqual, gridOf, type Judge, type Position } from "rune";
import type * as Skeleton from "./skeleton.ts";

function expectInside(m: typeof Skeleton, name: string, p: Position): void {
  if (!inside(gridOf(m.width, m.height, 0), p)) {
    throw new Error(
      `${name} is (${p.x}, ${p.y}), which is outside a grid of ${m.width} by ${m.height}: ` +
        `columns go from 0 to ${m.width - 1} and rows from 0 to ${m.height - 1}.`,
    );
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "The corners of a 7 by 5 grid",
  cases: [
    {
      name: "every corner is inside the grid",
      check: (m) => {
        expectInside(m, "southWestCorner", m.southWestCorner);
        expectInside(m, "southEastCorner", m.southEastCorner);
        expectInside(m, "northWestCorner", m.northWestCorner);
        expectInside(m, "northEastCorner", m.northEastCorner);
      },
    },
    {
      name: "each corner is the one its name says",
      check: (m) => {
        expectEqual("southWestCorner", m.southWestCorner, { x: 0, y: 0 });
        expectEqual("southEastCorner", m.southEastCorner, { x: 6, y: 0 });
        expectEqual("northWestCorner", m.northWestCorner, { x: 0, y: 4 });
        expectEqual("northEastCorner", m.northEastCorner, { x: 6, y: 4 });
      },
    },
    {
      name: "the bottom row has as many cells as the width",
      check: (m) => expectEqual("cellsPerRow", m.cellsPerRow, 7),
    },
  ],
};
