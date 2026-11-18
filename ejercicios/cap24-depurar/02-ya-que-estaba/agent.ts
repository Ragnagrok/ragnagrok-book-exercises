import type { Cursor } from "rune";

// Bar chart. The bottom row holds the data: on each cell, a number of red marks. Above each
// datum goes a bar of blue marks of that height, and the top of the tallest bar (or bars) also
// gets a green mark. If every datum is zero, there are no bars and no green mark.
// The cursor starts and ends on the south-west corner.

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
  let largest = datum(c);
  while (c.canMove("east")) {
    c.move("east");
    if (datum(c) > largest) {
      largest = datum(c);
    }
  }
  c.goToEdge("west");
  return largest;
}

/** Describes how many cells there are above the cursor's. It comes back to the cell where it started. */
function cellsAbove(c: Cursor): number {
  let room = 0;
  while (c.canMove("north")) {
    c.move("north");
    room = room + 1;
  }
  for (let i = 0; i < room; i++) {
    c.move("south");
  }
  return room;
}

/**
 * Draws a bar of `height` blue marks towards the north, starting on the cell above the
 * cursor. Precondition: the bar fits in the grid. It comes back to the cell where it started.
 */
export function drawBar(c: Cursor, height: number): void {
  const room = cellsAbove(c);
  // Defensive: draw only what fits, so that drawBar never fails.
  const fitting = Math.min(height, room);
  for (let i = 0; i < fitting; i++) {
    c.move("north");
    c.put("blue");
  }
  for (let i = 0; i < fitting; i++) {
    c.move("south");
  }
}

/** Puts a green mark on top of the current column's bar. Precondition: the bar is drawn. */
function markTop(c: Cursor): void {
  const height = datum(c);
  for (let i = 0; i < height; i++) {
    c.move("north");
  }
  c.put("green");
  for (let i = 0; i < height; i++) {
    c.move("south");
  }
}

/** Whether the current column's bar is one of the tallest. */
function isTallest(c: Cursor, maximum: number): boolean {
  return maximum > 0 && datum(c) === maximum;
}

/** Draws the current column's bar and, if it's one of the tallest, marks its top. */
function processColumn(c: Cursor, maximum: number): void {
  drawBar(c, datum(c));
  if (isTallest(c, maximum)) {
    markTop(c);
  }
}

/**
 * Draws the bar chart of the bottom row. Precondition: every bar fits in the grid.
 * It ends on the south-west corner.
 */
export function chart(c: Cursor): void {
  // Down to the data row, west to east one column at a time, and back to the corner.
  c.goToEdge("south");
  const maximum = maxHeight(c);
  processColumn(c, maximum);
  while (c.canMove("east")) {
    c.move("east");
    processColumn(c, maximum);
  }
  c.goToEdge("west");
}

/** Describes how many bars the chart has: the data on the cursor's row that aren't zero. */
export function countBars(c: Cursor): number {
  c.goToEdge("west");
  let bars = datum(c) > 0 ? 1 : 0;
  while (c.canMove("east")) {
    c.move("east");
    if (datum(c) > 0) {
      bars = bars + 1;
    }
  }
  c.goToEdge("west");
  return bars;
}

/** Describes the sum of the data on the cursor's row. It ends on the west edge of the row. */
export function totalData(c: Cursor): number {
  c.goToEdge("west");
  let total = datum(c);
  while (c.canMove("east")) {
    c.move("east");
    total = total + datum(c);
  }
  c.goToEdge("west");
  return total;
}
