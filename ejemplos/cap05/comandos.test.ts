// Everything chapter 5 shows about commands, effects and failures. Every grid that appears
// in the chapter comes from a snapshot in this file, or from running a `ts ejecutable` block of
// the chapter and comparing it with the `text salida=…` block the chapter shows.
import { describe, expect, it } from "vitest";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "05-comandos-y-efectos.md";
import { toText, run, sameGrid, requires, emptyGrid, type Cursor, type Result } from "rune";

/** What the chapter shows of a result: how it ended and the grid as text. */
function show(r: Result): string {
  switch (r.kind) {
    case "ok":
      return `ok\n${toText(r.grid)}`;
    case "failure":
      return `failure: ${r.reason}\n${toText(r.grid)}`;
    case "hung":
      return `hung after ${r.steps} steps\n${toText(r.grid)}`;
  }
}

function twoGreens(c: Cursor): void {
  c.put("green");
  c.put("green");
}

function putAndMove(c: Cursor): void {
  c.put("red");
  c.move("east");
}

function moveAndPut(c: Cursor): void {
  c.move("east");
  c.put("red");
}

function redAndBlue(c: Cursor): void {
  c.put("red");
  c.put("blue");
}

function blueAndRed(c: Cursor): void {
  c.put("blue");
  c.put("red");
}

function stair(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
  c.put("black");
}

function toTheSouth(c: Cursor): void {
  c.put("green");
  c.move("south");
  c.put("green");
}

function takeWithoutLooking(c: Cursor): void {
  c.take("red");
}

function northEastCorner(c: Cursor): void {
  c.goToEdge("north");
  c.goToEdge("east");
  c.put("blue");
}

function takeOneRed(c: Cursor): void {
  requires(c.hasMarks("red"), "takeOneRed needs a red mark on the current cell");
  c.take("red");
}

describe("5.2 · sequence", () => {
  it("two commands in a row: two green marks", () => {
    expect(show(run(twoGreens, emptyGrid(3, 2)))).toMatchInlineSnapshot(`
      "ok
        +------+------+------+
      1 |      |      |      |
      0 | @ G2 |      |      |
        +------+------+------+
          0      1      2"
    `);
  });

  it("order matters: put and move isn't move and put", () => {
    expect(show(run(putAndMove, emptyGrid(3, 1)))).toMatchInlineSnapshot(`
      "ok
        +----+----+----+
      0 | R1 | @  |    |
        +----+----+----+
          0    1    2"
    `);
    expect(show(run(moveAndPut, emptyGrid(3, 1)))).toMatchInlineSnapshot(`
      "ok
        +------+------+------+
      0 |      | @ R1 |      |
        +------+------+------+
          0      1      2"
    `);
  });

  it("sometimes order doesn't matter: two different programs describe the same grid", () => {
    const a = run(redAndBlue, emptyGrid(2, 2));
    const b = run(blueAndRed, emptyGrid(2, 2));
    expect(sameGrid(a.grid, b.grid)).toBe(true);
  });

  it("a stair (section 5.6): the chapter's block describes the grid the chapter shows", () => {
    const r = runFromBook(chapter, "escalon");
    expect(r.kind).toBe("ok");
    expect(asShown(r)).toBe(outputInBook(chapter, "escalon"));
    // And it's the same program as `stair`, the one in this file.
    expect(asShown(r)).toBe(toText(run(stair, emptyGrid(3, 3)).grid));
  });
});

describe("5.3 · run doesn't change anything: it returns a result", () => {
  it("the initial grid stays the same", () => {
    const initial = emptyGrid(3, 3);
    const r = run(stair, initial);
    expect(sameGrid(initial, emptyGrid(3, 3))).toBe(true);
    expect(sameGrid(r.grid, initial)).toBe(false);
  });

  it("the film: the grid after each command", () => {
    const r = run(putAndMove, emptyGrid(2, 1), { trace: true });
    expect(r.trace.map(toText).join("\n\n")).toMatchInlineSnapshot(`
      "  +------+------+
      0 | @ R1 |      |
        +------+------+
          0      1

        +----+----+
      0 | R1 | @  |
        +----+----+
          0    1"
    `);
  });
});

describe("5.4 · failure", () => {
  it("moving off the grid (section 5.5): the chapter's block fails as the chapter shows", () => {
    const r = runFromBook(chapter, "al-sur");
    expect(r.kind).toBe("failure");
    expect(asShown(r)).toBe(outputInBook(chapter, "al-sur"));
    expect(asShown(r)).toBe(show(run(toTheSouth, emptyGrid(3, 2))));
  });

  it("taking a mark that isn't there", () => {
    expect(show(run(takeWithoutLooking, emptyGrid(2, 1)))).toMatchInlineSnapshot(`
      "failure: can't take a red mark: there is none at (0, 0)
        +---+---+
      0 | @ |   |
        +---+---+
          0   1"
    `);
  });

  it("goToEdge never fails, on any grid", () => {
    expect(show(run(northEastCorner, emptyGrid(4, 3)))).toMatchInlineSnapshot(`
      "ok
        +------+------+------+------+
      2 |      |      |      | @ B1 |
      1 |      |      |      |      |
      0 |      |      |      |      |
        +------+------+------+------+
          0      1      2      3"
    `);
    expect(run(northEastCorner, emptyGrid(1, 1)).kind).toBe("ok");
  });

  it("a precondition of our own, with requires", () => {
    expect(show(run(takeOneRed, emptyGrid(2, 1)))).toMatchInlineSnapshot(`
      "failure: takeOneRed needs a red mark on the current cell
        +---+---+
      0 | @ |   |
        +---+---+
          0   1"
    `);
  });
});
