import type { Position } from "rune";

// A grid of 7 columns by 5 rows.
export const width = 7;
export const height = 5;

/** The bottom-left corner. */
export const southWestCorner: Position = { x: 0, y: 0 };

/** The bottom-right corner. In terms of `width` and `height`. */
export const southEastCorner: Position = { x: 0, y: 0 }; // to do

/** The top-left corner. In terms of `width` and `height`. */
export const northWestCorner: Position = { x: 0, y: 0 }; // to do

/** The top-right corner. In terms of `width` and `height`. */
export const northEastCorner: Position = { x: 0, y: 0 }; // to do

/** How many cells the bottom row has. */
export const cellsPerRow: number = 0; // to do
