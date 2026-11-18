import type { Cursor } from "rune";

// Each program gets the cursor in `c`. Write the commands between the braces, instead of
// `// to do`. Don't change the programs' names.

/** Puts two green marks on the current cell. */
export function twoGreens(c: Cursor): void {
  // to do
}

/** Puts one mark of each color on the current cell. */
export function oneOfEach(c: Cursor): void {
  // to do
}

/**
 * Puts a blue mark on the cell north of the current one, and comes back to the current one.
 * Precondition: there is a cell to the north.
 */
export function blueNorthAndBack(c: Cursor): void {
  // to do
}

/**
 * Puts a black mark on the current cell, another on the one to the east and another on the one
 * north of that: a stair. The cursor ends on the last marked cell.
 * Precondition: there is a cell to the east, and north of that there is another.
 */
export function stair(c: Cursor): void {
  // to do
}

/**
 * Takes a red mark from the current cell and puts it on the cell to the east, and leaves the
 * cursor there.
 * Precondition: there is a red mark on the current cell and there is a cell to the east.
 */
export function moveOneRedEast(c: Cursor): void {
  // to do
}
