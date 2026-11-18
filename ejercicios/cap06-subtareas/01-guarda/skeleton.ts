import type { Cursor } from "rune";

/**
 * Draws a 2 by 2 red tile, with the current cell as its south-west corner: a red mark on the
 * current cell, on the one to the east, on the one to the north and on the one to the
 * north-east. The cursor ends where it started.
 *
 * Precondition: there is a cell to the east, one to the north and one to the north-east.
 */
export function redTile(c: Cursor): void {
  // to do
}

/**
 * Same as `redTile`, but with blue marks. The cursor ends where it started.
 *
 * Precondition: there is a cell to the east, one to the north and one to the north-east.
 */
export function blueTile(c: Cursor): void {
  // to do
}

/**
 * Moves the cursor two cells east: from the south-west corner of one tile to the south-west
 * corner of the next tile. It doesn't touch any mark.
 *
 * Precondition: there are two cells to the east.
 */
export function nextTile(c: Cursor): void {
  // to do
}

/**
 * Draws a frieze of three tiles, red, blue and red, side by side towards the east. The current
 * cell is the south-west corner of the first one. The cursor ends on the south-west corner of
 * the last tile.
 *
 * Precondition: there is room for the three tiles: six columns counting the current one, and
 * one row to the north.
 */
export function frieze(c: Cursor): void {
  // to do, using the three subtasks above
}
