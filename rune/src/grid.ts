// The grid: cells in rows and columns, with a cursor standing on one of them.
//
// A `Grid<T>` is a value: none of these functions modify it. The ones that "change" something
// return a new grid. In the first part of the book the cells hold colored marks
// (`Grid<Marks>`, in "./cursor.ts"); later on, you choose what they hold.

import { Failure, samePosition, sameValue, type Position, neighbor as neighborOf, type Direction } from "./basics.ts";

/** A grid of `width` columns by `height` rows, with a `T` in each cell and a cursor. */
export interface Grid<T> {
  readonly width: number;
  readonly height: number;
  /** `rows[y][x]` is the cell at column `x`, row `y`. Row 0 is the bottom one. */
  readonly rows: readonly (readonly T[])[];
  /** Where the cursor stands. Always inside the grid. */
  readonly cursor: Position;
}

/**
 * A grid with `value` in every cell and the cursor at the south-west corner (0, 0).
 * Precondition: `width` and `height` are integers greater than 0.
 */
export function gridOf<T>(width: number, height: number, value: T): Grid<T> {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Failure(`a grid needs a positive whole width and height, not ${width} by ${height}`);
  }
  const rows: T[][] = [];
  for (let y = 0; y < height; y++) {
    const row: T[] = [];
    for (let x = 0; x < width; x++) {
      row.push(value);
    }
    rows.push(row);
  }
  return { width, height, rows, cursor: { x: 0, y: 0 } };
}

/** Whether position `p` falls inside the grid. */
export function inside<T>(g: Grid<T>, p: Position): boolean {
  return Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.x < g.width && p.y >= 0 && p.y < g.height;
}

/**
 * What the cell at `p` holds.
 * Precondition: `inside(g, p)`.
 */
export function at<T>(g: Grid<T>, p: Position): T {
  if (!inside(g, p)) {
    throw new Failure(`position (${p.x}, ${p.y}) is outside a grid of ${g.width} by ${g.height}`);
  }
  const row = g.rows[p.y];
  return row[p.x];
}

/**
 * A grid equal to `g`, except for the cell at `p`, which now holds `f` of what it held.
 * The cursor stays where it was. Precondition: `inside(g, p)`.
 */
export function update<T>(g: Grid<T>, p: Position, f: (previous: T) => T): Grid<T> {
  const previous = at(g, p);
  const rows = g.rows.map((row, y) => (y === p.y ? row.map((cell, x) => (x === p.x ? f(previous) : cell)) : row));
  return { width: g.width, height: g.height, rows, cursor: g.cursor };
}

/**
 * The same grid, with the cursor at `p`.
 * Precondition: `inside(g, p)`.
 */
export function withCursor<T>(g: Grid<T>, p: Position): Grid<T> {
  if (!inside(g, p)) {
    throw new Failure(`can't place the cursor at (${p.x}, ${p.y}): it's outside a grid of ${g.width} by ${g.height}`);
  }
  return { width: g.width, height: g.height, rows: g.rows, cursor: p };
}

/**
 * The position next to `p` towards `d`, if it exists in the grid; otherwise `undefined`.
 */
export function neighborIn<T>(g: Grid<T>, p: Position, d: Direction): Position | undefined {
  const q = neighborOf(p, d);
  return inside(g, q) ? q : undefined;
}

/** All the positions of the grid, row by row, bottom to top and left to right. */
export function positions<T>(g: Grid<T>): Position[] {
  const all: Position[] = [];
  for (let y = 0; y < g.height; y++) {
    for (let x = 0; x < g.width; x++) {
      all.push({ x, y });
    }
  }
  return all;
}

/** A grid of the same size and with the cursor in the same place, with `f` applied to each cell. */
export function map<T, U>(g: Grid<T>, f: (cell: T, p: Position) => U): Grid<U> {
  const rows = g.rows.map((row, y) => row.map((cell, x) => f(cell, { x, y })));
  return { width: g.width, height: g.height, rows, cursor: g.cursor };
}

/**
 * Whether two grids are equal: same size, the cursor in the same place and equal cells.
 * Cells are compared with `equal`; if it isn't given, they're compared as values.
 */
export function sameGrid<T>(a: Grid<T>, b: Grid<T>, equal: (x: T, y: T) => boolean = sameValue): boolean {
  if (a.width !== b.width || a.height !== b.height) return false;
  if (!samePosition(a.cursor, b.cursor)) return false;
  return positions(a).every((p) => equal(at(a, p), at(b, p)));
}
