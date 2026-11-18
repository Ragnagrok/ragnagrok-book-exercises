// Stage 3: fast-check generators for writing properties about Rune.
// It's the only Rune file that depends on fast-check.

import fc from "fast-check";
import { colors, directions, type Color, type Direction, type Position } from "./basics.ts";
import type { Grid } from "./grid.ts";
import type { Marks } from "./cursor.ts";

export interface Size {
  /** Maximum width and height. By default, 6. */
  readonly max?: number;
}

export const color: fc.Arbitrary<Color> = fc.constantFrom(...colors);
export const direction: fc.Arbitrary<Direction> = fc.constantFrom(...directions);

/** The marks of a cell: almost always few, and often none. */
export const marks: fc.Arbitrary<Marks> = fc
  .tuple(fc.nat({ max: 3 }), fc.nat({ max: 3 }), fc.nat({ max: 3 }), fc.nat({ max: 3 }))
  .map(([blue, black, red, green]): Marks => ({ blue, black, red, green }));

/** A grid of any size, with `cell` generating each content and the cursor anywhere. */
export function grid<T>(cell: fc.Arbitrary<T>, size: Size = {}): fc.Arbitrary<Grid<T>> {
  const max = size.max ?? 6;
  return fc
    .record({ width: fc.integer({ min: 1, max }), height: fc.integer({ min: 1, max }) })
    .chain(({ width, height }) =>
      fc
        .array(fc.array(cell, { minLength: width, maxLength: width }), { minLength: height, maxLength: height })
        .chain((rows) =>
          fc
            .record({ x: fc.integer({ min: 0, max: width - 1 }), y: fc.integer({ min: 0, max: height - 1 }) })
            .map((cursor) => ({ width, height, rows, cursor })),
        ),
    );
}

/** A position that falls inside `g`. */
export function positionIn<T>(g: Grid<T>): fc.Arbitrary<Position> {
  return fc.record({ x: fc.integer({ min: 0, max: g.width - 1 }), y: fc.integer({ min: 0, max: g.height - 1 }) });
}

/** Any grid of marks: size, marks and cursor position. */
export function gridOfMarks(size: Size = {}): fc.Arbitrary<Grid<Marks>> {
  return grid(marks, size);
}
