// Stage 1: the grid of marks and the cursor.
//
// In the first part of the book, each cell of the grid holds colored marks. The grid is a
// value: it's passed as an argument, returned and compared. The `Cursor` is the imperative way
// of working with it: an object with commands (move, put, take) that only exists while `run`
// is running your program.

import { Failure, colors, type Color, type Direction, neighbor as neighborOf } from "./basics.ts";
import { update, withCursor, inside, at, gridOf, type Grid } from "./grid.ts";

/** How many marks of each color a cell holds. */
export type Marks = Readonly<Record<Color, number>>;

/** A cell with no marks. */
export const noMarks: Marks = { blue: 0, black: 0, red: 0, green: 0 };

/**
 * A `width` by `height` grid with no marks and the cursor at the south-west corner (0, 0).
 * Precondition: `width` and `height` are integers greater than 0.
 */
export function emptyGrid(width: number, height: number): Grid<Marks> {
  return gridOf(width, height, noMarks);
}

/** Whether two cells hold the same marks. */
export function sameMarks(a: Marks, b: Marks): boolean {
  return colors.every((c) => a[c] === b[c]);
}

/** The cursor: what your program can do and ask about the grid. */
export interface Cursor {
  /** Moves the cursor one cell. Precondition: `canMove(d)`. */
  move(d: Direction): void;
  /** Moves the cursor all the way to the edge, towards `d`. Never fails. */
  goToEdge(d: Direction): void;
  /** Puts a mark of color `c` on the current cell. */
  put(c: Color): void;
  /** Takes a mark of color `c` from the current cell. Precondition: `hasMarks(c)`. */
  take(c: Color): void;
  /** Whether the cursor can move towards `d` without leaving the grid. */
  canMove(d: Direction): boolean;
  /** Whether the current cell has at least one mark of color `c`. */
  hasMarks(c: Color): boolean;
  /** How many marks of color `c` the current cell has. */
  count(c: Color): number;
}

/** What happened when running a program. It always carries a grid: the final one, or the one at the moment it stopped. */
export type Result =
  | { readonly kind: "ok"; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] }
  | { readonly kind: "failure"; readonly reason: string; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] }
  | { readonly kind: "hung"; readonly steps: number; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] };

export interface Options {
  /** How many cursor operations are allowed before the program counts as hung. By default, 10 000. */
  readonly maxSteps?: number;
  /** Whether to keep the grid after each command, to watch the film. By default, no. */
  readonly trace?: boolean;
}

/** Internal signal to stop a program that went over the step limit. */
class Hung extends Error {}

/**
 * Runs `program` on a copy of `initial` and returns what happened. It doesn't modify `initial`.
 *
 * Each cursor operation (command or question) counts as one step. A program that doesn't talk
 * to the cursor and never ends, like `while (true) {}`, can't be detected: no program can
 * decide, in general, whether another one ends.
 */
export function run(program: (c: Cursor) => void, initial: Grid<Marks>, options: Options = {}): Result {
  const maxSteps = options.maxSteps ?? 10_000;
  const trace: Grid<Marks>[] = [];
  let current = initial;
  let steps = 0;

  function countStep(): void {
    steps++;
    if (steps > maxSteps) throw new Hung();
  }

  function changeTo(next: Grid<Marks>): void {
    current = next;
    if (options.trace === true) trace.push(next);
  }

  function canMove(d: Direction): boolean {
    return inside(current, neighborOf(current.cursor, d));
  }

  const cursor: Cursor = {
    move(d) {
      countStep();
      if (!canMove(d)) {
        throw new Failure(`can't move ${d}: the cursor is at the edge, at (${current.cursor.x}, ${current.cursor.y})`);
      }
      changeTo(withCursor(current, neighborOf(current.cursor, d)));
    },
    goToEdge(d) {
      countStep();
      let p = current.cursor;
      while (inside(current, neighborOf(p, d))) p = neighborOf(p, d);
      changeTo(withCursor(current, p));
    },
    put(c) {
      countStep();
      changeTo(update(current, current.cursor, (m) => ({ ...m, [c]: m[c] + 1 })));
    },
    take(c) {
      countStep();
      if (at(current, current.cursor)[c] === 0) {
        throw new Failure(`can't take a ${c} mark: there is none at (${current.cursor.x}, ${current.cursor.y})`);
      }
      changeTo(update(current, current.cursor, (m) => ({ ...m, [c]: m[c] - 1 })));
    },
    canMove(d) {
      countStep();
      return canMove(d);
    },
    hasMarks(c) {
      countStep();
      return at(current, current.cursor)[c] > 0;
    },
    count(c) {
      countStep();
      return at(current, current.cursor)[c];
    },
  };

  try {
    program(cursor);
    return { kind: "ok", grid: current, trace };
  } catch (e) {
    if (e instanceof Failure) return { kind: "failure", reason: e.reason, grid: current, trace };
    if (e instanceof Hung) return { kind: "hung", steps: maxSteps, grid: current, trace };
    throw e;
  }
}
