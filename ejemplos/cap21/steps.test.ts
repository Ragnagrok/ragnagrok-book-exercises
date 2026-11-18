// Chapter 21's tests. The first `describe` is the test file the chapter shows (regions
// "first-test" and "more-examples"); the rest checks every other thing the chapter says: the
// messages it shows, the counts it gives and that its code blocks are this code.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it, test } from "vitest";
import { directions, emptyGrid, fromText, positions, run, toText, withCursor, type Direction } from "rune";
import * as chartAgent from "../../ejercicios/cap12-puesta-en-comun/01-grafico-de-barras/agent.ts";
import { outputInBook } from "../libro.ts";
import { blockInBook, regionOf } from "./regions.ts";
import { agentStepsToEdge, stepsToEdge } from "./steps.ts";

const chapter = "21-tests-por-ejemplos.md";

// #region first-test
describe("stepsToEdge", () => {
  it("from the middle of a 3 by 3 grid, there is one step towards the east", () => {
    // Arrange: the situation
    const g = fromText(`
      |   |   |   |
      |   | @ |   |
      |   |   |   |
    `);
    // Act: what is being tested
    const steps = stepsToEdge(g, "east");
    // Assert: what has to be true
    expect(steps).toBe(1);
  });
  // #endregion

  // #region more-examples
  it("on a 1 by 1 grid there are no steps, in any direction", () => {
    for (const d of directions) {
      expect(stepsToEdge(emptyGrid(1, 1), d)).toBe(0);
    }
  });

  it("on a grid that isn't square, the height counts towards the north", () => {
    expect(stepsToEdge(emptyGrid(4, 2), "north")).toBe(1);
  });

  it("towards the west and the south, from the north-east corner", () => {
    const g = withCursor(emptyGrid(3, 2), { x: 2, y: 1 });
    expect(stepsToEdge(g, "west")).toBe(2);
    expect(stepsToEdge(g, "south")).toBe(1);
  });

  it("moving that many times leaves the cursor on the edge", () => {
    const g = withCursor(emptyGrid(4, 3), { x: 1, y: 1 });
    const r = run((c) => {
      for (let i = 0; i < stepsToEdge(g, "east"); i++) c.move("east");
    }, g);
    expect(r.grid.cursor).toEqual({ x: 3, y: 1 });
  });
});
// #endregion

/** The message an `expect` gives when it doesn't hold, without the terminal's color codes. */
function messageOf(check: () => void): string {
  try {
    check();
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return message.replace(new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g"), "").trimEnd();
  }
  return "(it held)";
}

describe("what the chapter says", () => {
  test("its code blocks are this code", () => {
    expect(blockInBook(chapter, "steps-to-edge")).toBe(regionOf("./steps.ts", "steps-to-edge"));
    expect(blockInBook(chapter, "agent-steps")).toBe(regionOf("./steps.ts", "agent-steps"));
    expect(blockInBook(chapter, "first-test")).toBe(regionOf("./steps.test.ts", "first-test"));
    expect(blockInBook(chapter, "more-examples")).toBe(regionOf("./steps.test.ts", "more-examples"));
    expect(blockInBook(chapter, "snapshot")).toBe(regionOf("./steps.test.ts", "snapshot"));
  });

  test("a judge is a list of tests: the adapter is the same in every exercise", () => {
    const adapter = readFileSync(fileURLToPath(new URL("../../ejercicios/cap07-parametros/03-doble/judge.test.ts", import.meta.url)), "utf8");
    expect(blockInBook(chapter, "adaptador")).toBe(adapter.trimEnd());
  });

  test("the agent's version passes the examples on square grids", () => {
    const square = withCursor(emptyGrid(3, 3), { x: 1, y: 1 });
    for (const d of directions) expect(agentStepsToEdge(square, d)).toBe(stepsToEdge(square, d));
    for (const d of directions) expect(agentStepsToEdge(emptyGrid(1, 1), d)).toBe(0);
  });

  test("and fails the non-square one, with this message", () => {
    const message = messageOf(() => expect(agentStepsToEdge(emptyGrid(4, 2), "north")).toBe(1));
    expect(message).toBe(outputInBook(chapter, "mensaje-de-falla"));
  });

  test("toBe compares identity, toEqual compares content", () => {
    expect(messageOf(() => expect({ x: 3, y: 1 }).toEqual({ x: 3, y: 1 }))).toBe("(it held)");
    expect(messageOf(() => expect({ x: 3, y: 1 }).toBe({ x: 3, y: 1 }))).toBe(outputInBook(chapter, "tobe-con-objetos"));
  });

  test("the inputs of stepsToEdge on grids of up to 6 by 6", () => {
    // Marks don't matter: what matters is the size, the cursor and the direction.
    let inputs = 0;
    for (let w = 1; w <= 6; w++) {
      for (let h = 1; h <= 6; h++) inputs += positions(emptyGrid(w, h)).length * directions.length;
    }
    expect(inputs).toBe(1764);
  });

  test("the examples of the first describe tell the book's version from the agent's on just one input", () => {
    const tried: { readonly g: ReturnType<typeof emptyGrid>; readonly d: Direction }[] = [
      { g: fromText("|   |   |   |\n|   | @ |   |\n|   |   |   |"), d: "east" },
      ...directions.map((d) => ({ g: emptyGrid(1, 1), d })),
      { g: emptyGrid(4, 2), d: "north" },
      { g: withCursor(emptyGrid(3, 2), { x: 2, y: 1 }), d: "west" },
      { g: withCursor(emptyGrid(3, 2), { x: 2, y: 1 }), d: "south" },
      { g: withCursor(emptyGrid(4, 3), { x: 1, y: 1 }), d: "east" },
    ];
    expect(tried.filter(({ g, d }) => agentStepsToEdge(g, d) !== stepsToEdge(g, d))).toHaveLength(1);
  });

  test("compound reliability: 0.95^10 and 0.9^10", () => {
    expect((0.95 ** 10).toFixed(3)).toBe("0.599");
    expect((0.9 ** 10).toFixed(3)).toBe("0.349");
    expect((0.99 ** 10).toFixed(3)).toBe("0.904");
    expect((0.95 ** 20).toFixed(3)).toBe("0.358");
  });
});

// #region snapshot
it("the bar of a datum of 3, on a grid with room for 2", () => {
  const initial = fromText(`
    |      |
    |      |
    | @ R3 |
  `);
  const r = run((c) => chartAgent.drawBar(c, 3), initial);
  expect(toText(r.grid)).toMatchInlineSnapshot(`
    "  +------+
    2 | B1   |
    1 | B1   |
    0 | @ R3 |
      +------+
        0"
  `);
});
// #endregion
