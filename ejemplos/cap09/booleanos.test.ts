// Chapter 9: the read-only functions of section 9.3 and of exercise 6 of the
// Ejercitación, and what the text says about them.
import { expect, test } from "vitest";
import { fromText, run, emptyGrid, type Cursor, type Direction, type Grid, type Marks } from "rune";

function hasRedAndBlue(c: Cursor): boolean {
  return c.hasMarks("red") === true && c.hasMarks("blue") === true;
}

function onEastEdge(c: Cursor): boolean {
  if (c.canMove("east")) {
    return false;
  } else {
    return true;
  }
}

function markByDirectionSimple(c: Cursor, d: Direction): void {
  if (d === "north") {
    c.put("blue");
  } else if (d === "east") {
    c.put("red");
  } else {
    c.put("green");
  }
}

function ask(f: (c: Cursor) => boolean, g: Grid<Marks>): boolean {
  let answer = false;
  run((c) => {
    answer = f(c);
  }, g);
  return answer;
}

test("9.3: comparing with true describes the same as not comparing", () => {
  for (const cell of ["| @ |", "| @ R1 |", "| @ B1 |", "| @ B1R1 |"]) {
    const g = fromText(cell);
    expect(ask(hasRedAndBlue, g)).toBe(ask((c) => c.hasMarks("red") && c.hasMarks("blue"), g));
  }
});

test("9.3: the if that picks between true and false describes the same as the negation", () => {
  for (const cell of ["| @ |   |", "|   | @ |"]) {
    const g = fromText(cell);
    expect(ask(onEastEdge, g)).toBe(ask((c) => !c.canMove("east"), g));
  }
});

test("Exercise 6: the 'simple' version puts green for the west", () => {
  const r = run((c) => markByDirectionSimple(c, "west"), emptyGrid(1, 1));
  expect(r.grid).toEqual(fromText("| @ G1 |"));
});
