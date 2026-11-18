import fc from "fast-check";
import { describe, expect, it } from "vitest";
import * as arb from "../src/arbitraries.ts";
import {
  sameValue,
  toText,
  update,
  fromText,
  run,
  at,
  expectFailure,
  expectGrid,
  emptyGrid,
  sameGrid,
  opposite,
  positions,
  requires,
  simulate,
  gridOf,
  type Cursor,
  type World,
} from "../src/index.ts";

describe("the grid is a value", () => {
  it("update returns a new grid and leaves the original alone", () => {
    const g = gridOf(3, 2, 0);
    const h = update(g, { x: 2, y: 1 }, (n) => n + 5);
    expect(at(g, { x: 2, y: 1 })).toBe(0);
    expect(at(h, { x: 2, y: 1 })).toBe(5);
  });

  it("at outside the grid fails", () => {
    expect(() => at(gridOf(2, 2, 0), { x: 2, y: 0 })).toThrow(/outside/);
  });

  it("positions visits every cell, once each", () => {
    expect(positions(gridOf(3, 2, 0))).toHaveLength(6);
  });
});

describe("run", () => {
  it("doesn't modify the initial grid", () => {
    const initial = emptyGrid(3, 3);
    run((c) => c.put("red"), initial);
    expect(at(initial, { x: 0, y: 0 }).red).toBe(0);
  });

  it("a red line of 3", () => {
    const r = run((c) => {
      for (let i = 0; i < 3; i++) {
        c.put("red");
        c.move("east");
      }
    }, emptyGrid(4, 2));
    expectGrid(
      r,
      fromText(`
        |    |    |    |   |
        | R1 | R1 | R1 | @ |
      `),
    );
  });

  it("a failure carries the reason and the grid at the moment of the error", () => {
    const r = run((c) => {
      c.put("green");
      c.move("west");
      c.put("green");
    }, emptyGrid(2, 2));
    expectFailure(r, "can't move west");
    expect(r.grid).toEqual(fromText("|    |  |\n| @ G1 |  |"));
  });

  it("take with no marks fails", () => {
    expectFailure(run((c) => c.take("blue"), emptyGrid(1, 1)), "can't take");
  });

  it("requires turns a reader's precondition into a failure", () => {
    const r = run(() => requires(false, "the size must be at least 2"), emptyGrid(1, 1));
    expectFailure(r, "the size must be at least 2");
  });

  it("a loop that doesn't advance ends as hung", () => {
    const r = run((c) => {
      while (c.canMove("north")) c.put("black");
    }, emptyGrid(2, 2), { maxSteps: 100 });
    expect(r.kind).toBe("hung");
  });

  it("keeps the trace only when asked", () => {
    const program = (c: Cursor) => {
      c.put("blue");
      c.move("north");
    };
    expect(run(program, emptyGrid(1, 2)).trace).toHaveLength(0);
    expect(run(program, emptyGrid(1, 2), { trace: true }).trace).toHaveLength(2);
  });

  it("goToEdge never fails", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        expect(run((c) => c.goToEdge(d), g).kind).toBe("ok");
      }),
    );
  });
});

describe("Rune's properties", () => {
  it("reading what was written gives back the same grid", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), (g) => {
        expect(sameGrid(fromText(toText(g)), g)).toBe(true);
      }),
    );
  });

  it("moving and coming back changes nothing, unless there was a failure", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        const r = run((c) => {
          c.move(d);
          c.move(opposite(d));
        }, g);
        if (r.kind === "ok") expect(sameGrid(r.grid, g)).toBe(true);
        else expect(r.kind).toBe("failure");
      }),
    );
  });

  it("put and take cancel out", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.color, (g, color) => {
        const r = run((c) => {
          c.put(color);
          c.take(color);
        }, g);
        expectGrid(r, g);
      }),
    );
  });
});

describe("the text", () => {
  it("reads as the documentation says", () => {
    const g = fromText(`
        +------+------+------+
      2 |      |      |      |
      1 |      | R2   |      |
      0 | @    |      | B3G1 |
        +------+------+------+
          0      1      2
    `);
    expect(at(g, { x: 1, y: 1 }).red).toBe(2);
    expect(at(g, { x: 2, y: 0 })).toEqual({ blue: 3, black: 0, red: 0, green: 1 });
    expect(g.cursor).toEqual({ x: 0, y: 0 });
    expect(toText(g)).toBe(
      [
        "  +------+------+------+",
        "2 |      |      |      |",
        "1 |      | R2   |      |",
        "0 | @    |      | B3G1 |",
        "  +------+------+------+",
        "    0      1      2",
      ].join("\n"),
    );
  });

  it("rejects badly written cells and extra cursors", () => {
    expect(() => fromText("| @ X1 |")).toThrow(/can't read/);
    expect(() => fromText("| @ R1R2 |")).toThrow(/repeats/);
    expect(() => fromText("| @ | @ |")).toThrow(/exactly one cursor/);
  });
});

describe("worlds with rules", () => {
  it("simulate returns every state, starting with the initial one", () => {
    const counter: World<number, "up" | "down"> = {
      initial: 0,
      step: (n, a) => (a === "up" ? n + 1 : n - 1),
      draw: (n) => gridOf(1, 1, String(n)),
    };
    expect(simulate(counter, ["up", "up", "down"])).toEqual([0, 1, 2, 1]);
  });
});

describe("sameValue with maps and sets", () => {
  it("compares maps by content", () => {
    expect(sameValue(new Map([["red", 1]]), new Map([["red", 1]]))).toBe(true);
    expect(sameValue(new Map([["red", 1]]), new Map([["red", 2]]))).toBe(false);
    expect(sameValue(new Map([["red", 1]]), new Map([["blue", 1]]))).toBe(false);
    expect(sameValue(new Map(), new Map([["red", 1]]))).toBe(false);
  });
  it("compares sets by content", () => {
    expect(sameValue(new Set(["a", "b"]), new Set(["b", "a"]))).toBe(true);
    expect(sameValue(new Set(["a"]), new Set(["b"]))).toBe(false);
    expect(sameValue(new Set(["a"]), ["a"])).toBe(false);
  });
});
