// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

import type { Position } from "rune";

// A grid of 7 columns by 5 rows.
export const width = 7;
export const height = 5;

/** The bottom-left corner. */
export const southWestCorner: Position = { x: 0, y: 0 };

/** The bottom-right corner: column number `width`. */
export const southEastCorner: Position = { x: width, y: 0 };

/** The top-left corner: row number `height`. */
export const northWestCorner: Position = { x: 0, y: height };

/** The top-right corner. */
export const northEastCorner: Position = { x: width, y: height };

/** How many cells the bottom row has. */
export const cellsPerRow: number = width;
