import { samePosition, opposite, neighbor, type Direction, type Position } from "rune";

// A grid of 6 columns by 4 rows. These three names are already given: use them.
export const width = 6;
export const height = 4;
export const origin: Position = { x: 0, y: 0 };

/** How many cells the grid has. Write it in terms of `width` and `height`. */
export const cellCount: number = 0; // to do

/** The top-right cell. Write it in terms of `width` and `height`. */
export const northEastCorner: Position = origin; // to do

/** The cell right north of the origin. Use `neighbor`. */
export const northOfOrigin: Position = origin; // to do

/** The direction to move in to come back after going east. Use `opposite`. */
export const backFromEast: Direction = "north"; // to do

/**
 * Whether the west neighbor of the east neighbor of the origin is the origin.
 * Use `samePosition` and `neighbor`.
 */
export const goingAndComingBackIsStaying: boolean = samePosition(origin, { x: 1, y: 1 }); // to do

/** A string that says the size of the grid, like this: "6 by 4". Use `width`, `height` and `+`. */
export const sizeAsText: string = ""; // to do

