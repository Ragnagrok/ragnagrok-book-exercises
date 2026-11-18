// Chapter 22's properties. The `describe` blocks with regions are the code the chapter shows;
// the last one checks everything else the chapter says: the reports it shows, the
// counterexamples and that its code blocks are this code.
import fc from "fast-check";
import { describe, expect, it, test } from "vitest";
import { Failure, at, colors, emptyGrid, fromText, gridOf, opposite, positions, run, sameGrid, toText, update, withCursor, type Grid, type Marks, type Result } from "rune";
import * as arb from "rune/arbitraries";
import { outputInBook } from "../libro.ts";
import { blockInBook, regionOf } from "../cap21/regions.ts";
import { agentStepsToEdge, stepsToEdge } from "../cap21/steps.ts";
import { applyDiscount } from "./discount.ts";
import { andThen, skip, type Program } from "./pieces.ts";

const chapter = "22-propiedades.md";

// #region first-property
describe("stepsToEdge, as a law", () => {
  it("towards the east plus towards the west is the width minus one", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), (g) => {
        return stepsToEdge(g, "east") + stepsToEdge(g, "west") === g.width - 1;
      }),
    );
  });
});
// #endregion

// #region laws-of-rune
describe("Rune's laws", () => {
  it("reading what was written gives back the same grid (a round trip)", () => {
    fc.assert(fc.property(arb.gridOfMarks(), (g) => sameGrid(fromText(toText(g)), g)));
  });

  it("moving and coming back changes nothing, unless the first move fails (an inverse)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        const r = run((c) => {
          c.move(d);
          c.move(opposite(d));
        }, g);
        return r.kind === "failure" || (r.kind === "ok" && sameGrid(r.grid, g));
      }),
    );
  });

  it("put and take cancel out (another inverse)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.color, (g, color) => {
        const r = run((c) => {
          c.put(color);
          c.take(color);
        }, g);
        return r.kind === "ok" && sameGrid(r.grid, g);
      }),
    );
  });

  it("going to the edge twice is the same as going once (idempotence)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        const once = run((c) => c.goToEdge(d), g);
        const twice = run((c) => {
          c.goToEdge(d);
          c.goToEdge(d);
        }, g);
        return sameGrid(once.grid, twice.grid);
      }),
    );
  });

  it("moving doesn't change any mark (an invariant)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        const r = run((c) => c.move(d), g);
        return positions(g).every((p) => colors.every((k) => at(r.grid, p)[k] === at(g, p)[k]));
      }),
    );
  });
});
// #endregion

// The pair that flips the grid upside down, on the way there and on the way back.
// #region flipped
function flip(g: Grid<Marks>): Grid<Marks> {
  const rows = [...g.rows].reverse();
  return { ...g, rows, cursor: { x: g.cursor.x, y: g.height - 1 - g.cursor.y } };
}
const agentToText = (g: Grid<Marks>): string => toText(flip(g));
const agentFromText = (text: string): Grid<Marks> => flip(fromText(text));
// #endregion

/** Two results say the same: same kind, same grid and, for a failure, same reason. */
function sameResult(r: Result, s: Result): boolean {
  if (r.kind !== s.kind || !sameGrid(r.grid, s.grid)) return false;
  if (r.kind === "failure" && s.kind === "failure") return r.reason === s.reason;
  return true;
}

const commandOf = fc.oneof(
  arb.direction.map((d): Program => (c) => c.move(d)),
  arb.color.map((k): Program => (c) => c.put(k)),
  arb.color.map((k): Program => (c) => c.take(k)),
);
/** Short programs: up to four commands, which sometimes fail. */
const programs: fc.Arbitrary<Program> = fc.array(commandOf, { maxLength: 4 }).map((ps) => ps.reduce(andThen, skip));

// #region laws-of-then
describe("the laws of andThen", () => {
  it("is associative: how the pieces are grouped doesn't matter", () => {
    fc.assert(
      fc.property(programs, programs, programs, arb.gridOfMarks(), (a, b, c, g) =>
        sameResult(run(andThen(andThen(a, b), c), g), run(andThen(a, andThen(b, c)), g)),
      ),
    );
  });

  it("skip is neutral, on both sides", () => {
    fc.assert(
      fc.property(programs, arb.gridOfMarks(), (a, g) =>
        sameResult(run(andThen(skip, a), g), run(a, g)) && sameResult(run(andThen(a, skip), g), run(a, g)),
      ),
    );
  });
});
// #endregion

/** What fast-check says when a property fails, with the seed fixed so the chapter can show it. */
function reportOf<Ts extends unknown[]>(property: fc.IRawProperty<Ts>, seed: number): string {
  try {
    fc.assert(property, { seed });
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
  return "(it held)";
}

describe("what the chapter says", () => {
  test("its code blocks are this code", () => {
    for (const id of ["first-property", "laws-of-rune", "flipped", "laws-of-then", "agent-north-south", "square-generator", "discount-properties"]) {
      expect(blockInBook(chapter, id)).toBe(regionOf("../cap22/properties.test.ts", id));
    }
    expect(blockInBook(chapter, "discount")).toBe(regionOf("../cap22/discount.ts", "discount"));
    expect(blockInBook(chapter, "pieces")).toBe(regionOf("../cap22/pieces.ts", "pieces"));
  });

  // #region agent-north-south
  const northPlusSouth = (f: typeof stepsToEdge) =>
    fc.property(arb.gridOfMarks(), (g) => f(g, "north") + f(g, "south") === g.height - 1);
  // #endregion

  test("the agent's version breaks north plus south, and fast-check says so like this", () => {
    expect(reportOf(northPlusSouth(agentStepsToEdge), 22)).toBe(outputInBook(chapter, "informe-norte-sur"));
  });

  test("the first counterexample it found, and the one it shrank it to", () => {
    const first = fc.check(northPlusSouth(agentStepsToEdge), { seed: 22, endOnFailure: true });
    const shrunk = fc.check(northPlusSouth(agentStepsToEdge), { seed: 22 });
    expect(first.failed && shrunk.failed).toBe(true);
    const [g0] = first.counterexample ?? [emptyGrid(1, 1)];
    const [g1] = shrunk.counterexample ?? [emptyGrid(1, 1)];
    expect(toText(g0)).toBe(outputInBook(chapter, "antes-de-achicar"));
    expect(toText(g1)).toBe(outputInBook(chapter, "despues-de-achicar"));
    expect(shrunk.numShrinks).toBe(13);
    expect(first.numRuns).toBe(1);
  });

  test("the book's version satisfies both laws", () => {
    fc.assert(northPlusSouth(stepsToEdge));
  });

  // #region square-generator
  const squares = fc.integer({ min: 1, max: 6 }).map((n) => emptyGrid(n, n));
  const onSquares = fc.property(squares, (g) => agentStepsToEdge(g, "north") + agentStepsToEdge(g, "south") === g.height - 1);
  // #endregion

  test("on square grids, the agent's version can't be caught: 100 000 runs find nothing", () => {
    expect(fc.check(onSquares, { numRuns: 100_000, seed: 22 }).failed).toBe(false);
  });

  test("the flipped pair passes the round trip, and fails the example of the documentation", () => {
    fc.assert(fc.property(arb.gridOfMarks(), (g) => sameGrid(agentFromText(agentToText(g)), g)));
    const g = update(gridOf(3, 3, { blue: 0, black: 0, red: 0, green: 0 }), { x: 1, y: 1 }, (m) => ({ ...m, red: 2 }));
    const documented = withCursor(update(g, { x: 2, y: 0 }, (m) => ({ ...m, blue: 3, green: 1 })), { x: 0, y: 0 });
    expect(toText(documented)).toBe(outputInBook(chapter, "ejemplo-de-la-documentacion"));
    expect(agentToText(documented)).toBe(outputInBook(chapter, "ejemplo-dado-vuelta"));
  });

  // #region discount-properties
  const carts = fc.array(
    fc.record({ price: fc.integer({ min: 0, max: 1_000_000 }), quantity: fc.integer({ min: 0, max: 100 }) }),
  );
  const neverNegative = (discounts: fc.Arbitrary<number>) =>
    fc.property(carts, discounts, (items, d) => applyDiscount(items, d) >= 0);
  // #endregion

  test("with discounts from 0 to 100, 100 000 runs find nothing", () => {
    expect(fc.check(neverNegative(fc.integer({ min: 0, max: 100 })), { numRuns: 100_000, seed: 22 }).failed).toBe(false);
  });

  test("with discounts from -1000 to 1000, it finds one cent at 101%", () => {
    expect(reportOf(neverNegative(fc.integer({ min: -1000, max: 1000 })), 22)).toBe(outputInBook(chapter, "informe-descuento"));
  });

  test("-0, the counterexample that wasn't one", () => {
    expect(Object.is(applyDiscount([], 150), -0)).toBe(true);
    expect(applyDiscount([], 150) >= 0).toBe(true);
  });

  test("the three wrong andThen of exercise 03 are associative, and skip being neutral catches two of them", () => {
    const forgiving = (f: Program, s: Program): Program => (c) => {
      try {
        f(c);
      } catch (e) {
        if (!(e instanceof Failure)) throw e;
      }
      s(c);
    };
    const reversed = (f: Program, s: Program): Program => (c) => {
      s(c);
      f(c);
    };
    const reset = (f: Program, s: Program): Program => (c) => {
      f(c);
      c.goToEdge("west");
      c.goToEdge("south");
      s(c);
    };
    for (const t of [forgiving, reversed, reset]) {
      fc.assert(
        fc.property(programs, programs, programs, arb.gridOfMarks(), (a, b, c, g) => sameResult(run(t(t(a, b), c), g), run(t(a, t(b, c)), g))),
        { seed: 22, numRuns: 500 },
      );
    }
    const breaksNeutral = (t: typeof andThen) =>
      fc.check(
        fc.property(programs, arb.gridOfMarks(), (a, g) => sameResult(run(t(skip, a), g), run(a, g)) && sameResult(run(t(a, skip), g), run(a, g))),
        { seed: 22, numRuns: 500 },
      ).failed;
    expect([breaksNeutral(forgiving), breaksNeutral(reversed), breaksNeutral(reset)]).toEqual([true, false, true]);
  });

  test("the arbitraries generate grids of up to 6 by 6 by default", () => {
    const sizes = fc.sample(arb.gridOfMarks(), { numRuns: 1000, seed: 22 }).map((g) => Math.max(g.width, g.height));
    expect(Math.max(...sizes)).toBe(6);
    expect(Math.min(...sizes)).toBe(1);
  });
});
