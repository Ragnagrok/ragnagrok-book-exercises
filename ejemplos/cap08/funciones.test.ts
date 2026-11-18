// Chapter 8: the functions the chapter shows as read-only code (sections 8.5 and
// exercise 6 of the Ejercitación), and the values the text says they describe.
import { expect, test } from "vitest";
import { fromText, run, neighbor, type Cursor, type Position } from "rune";

function cells(width: number, height: number): number {
  return width * height;
}

function toTheNorthEast(p: Position): Position {
  return neighbor(neighbor(p, "east"), "north");
}

function northEastCorner(width: number, height: number): Position {
  return { x: width - 1, y: height - 1 };
}

function blacksToTheWest(c: Cursor): number {
  c.move("west");
  c.move("east");
  return c.count("black");
}

test("8.5: cells(6, 4) describes 24", () => {
  expect(cells(6, 4)).toBe(24);
});

test("8.5: toTheNorthEast({ x: 2, y: 1 }) describes { x: 3, y: 2 }", () => {
  expect(toTheNorthEast({ x: 2, y: 1 })).toEqual({ x: 3, y: 2 });
});

test("8.5: northEastCorner(6, 4) describes { x: 5, y: 3 }", () => {
  expect(northEastCorner(6, 4)).toEqual({ x: 5, y: 3 });
});

test("Exercise 6: blacksToTheWest comes back, but counts the ones on the current cell", () => {
  const initial = fromText("| K2 | @ |");
  let answer = -1;
  const r = run((c) => {
    answer = blacksToTheWest(c);
  }, initial);
  expect(r.kind).toBe("ok");
  expect(answer).toBe(0);
  expect(r.grid.cursor).toEqual({ x: 1, y: 0 });
});
