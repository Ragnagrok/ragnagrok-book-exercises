// What an agent answered when we asked it for chapter 12's bar chart. It has three
// deliberate mistakes, of three different kinds (see enunciado.md, "Revisar al agente").

import type { Cursor } from "rune";

// Bar chart. The bottom row holds the data: on each cell, a number of red
// marks. Above each datum goes a bar of blue marks of that height, and the top of the
// tallest bar also gets a green mark. The cursor starts and ends on the south-west
// corner.

/** Describes the datum of the current column: how many red marks are on the cursor's cell. */
function datum(c: Cursor): number {
  return c.count("red");
}

/**
 * Describes the height of the tallest bar: the largest datum on the cursor's row.
 * Precondition: the cursor is on the data row. It ends on the west edge of the row.
 */
export function maxHeight(c: Cursor): number {
  c.goToEdge("west");
  let largest = 0;
  while (c.canMove("east")) {
    if (datum(c) > largest) {
      largest = datum(c);
    }
    c.move("east");
  }
  c.goToEdge("west");
  return largest;
}

/**
 * Draws a bar of `height` blue marks towards the north, starting on the cell above the
 * cursor. If the bar doesn't fit, it draws it up to the edge, so as not to leave the grid.
 * Precondition: the cursor is on the bottom row. It comes back to the cell where it started.
 */
export function drawBar(c: Cursor, height: number): void {
  for (let i = 0; i < height; i++) {
    if (c.canMove("north")) {
      c.move("north");
      c.put("blue");
    }
  }
  c.goToEdge("south");
}

/** Puts a green mark on top of the current column's bar. It starts and ends on the datum. */
function markTop(c: Cursor): void {
  const height = datum(c);
  for (let i = 0; i < height; i++) {
    if (c.canMove("north")) {
      c.move("north");
    }
  }
  c.put("green");
}

/** Draws the current column's bar and, if it's one of the tallest, marks its top. */
function processColumn(c: Cursor, maximum: number): void {
  drawBar(c, datum(c));
  if (maximum > 0 && datum(c) === maximum) {
    markTop(c);
  }
}

/** Draws the bar chart of the bottom row. It ends on the south-west corner. */
export function chart(c: Cursor): void {
  c.goToEdge("south");
  const maximum = maxHeight(c);
  processColumn(c, maximum);
  while (c.canMove("east")) {
    c.move("east");
    processColumn(c, maximum);
  }
  c.goToEdge("west");
}
