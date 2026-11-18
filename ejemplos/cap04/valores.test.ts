// Everything chapter 4 claims about what value an expression describes. If any of these
// claims stops being true, this file fails and the chapter has to be fixed.
import { describe, expect, it } from "vitest";
import { samePosition, opposite, neighbor, type Color, type Direction, type Position } from "rune";

describe("4.1 · different expressions, same value", () => {
  it("5, 4 + 1, 2 + 3 and 10 / 2 describe the same number", () => {
    expect(4 + 1).toBe(5);
    expect(2 + 3).toBe(5);
    expect(10 / 2).toBe(5);
    expect((2 + 3) * 4).toBe(20);
    expect(2 + 3 * 4).toBe(14);
  });

  it("strings are values too", () => {
    expect("Mar" + "tina").toBe("Martina");
    expect("Martina".length).toBe(7);
  });

  it("and so are booleans", () => {
    expect(2 + 3 === 5).toBe(true);
    expect(2 + 3 > 7).toBe(false);
    expect(3 < 5 && 5 < 4).toBe(false);
  });
});

describe("4.2 · the surprises of number", () => {
  it("dividing by zero doesn't fail: it describes Infinity", () => {
    expect(1 / 0).toBe(Infinity);
    expect(-1 / 0).toBe(-Infinity);
  });

  it("0 / 0 describes NaN, which isn't even equal to itself", () => {
    expect(Number.isNaN(0 / 0)).toBe(true);
    const nan = 0 / 0;
    expect(nan === nan).toBe(false);
  });

  it("0.1 + 0.2 isn't 0.3", () => {
    expect(0.1 + 0.2).toBe(0.30000000000000004);
    expect(0.1 + 0.2 === 0.3).toBe(false);
  });

  it("whole numbers are exact only up to 2^53", () => {
    expect(Number.MAX_SAFE_INTEGER).toBe(9007199254740991);
    expect(2 ** 53 + 1 === 2 ** 53).toBe(true);
  });

  it("the payment in the Revisar al agente box doesn't cover the debt", () => {
    const payment = 10.1;
    const surcharge = 0.2;
    const debt = 10.3;
    expect(payment + surcharge).toBe(10.299999999999999);
    expect(payment + surcharge === debt).toBe(false);
  });

  it('"3" + 2 isn\'t 5: it\'s the string "32"', () => {
    expect("3" + 2).toBe("32");
  });
});

describe("4.4 · Rune values", () => {
  it("opposite describes the contrary direction", () => {
    const d: Direction = "north";
    expect(opposite(d)).toBe("south");
    expect(opposite(opposite("east"))).toBe("east");
  });

  it("neighbor describes the position next door, without moving anything", () => {
    const origin: Position = { x: 0, y: 0 };
    expect(neighbor(origin, "north")).toEqual({ x: 0, y: 1 });
    expect(neighbor(neighbor(origin, "east"), "east")).toEqual({ x: 2, y: 0 });
    expect(origin).toEqual({ x: 0, y: 0 });
  });

  it("neighbor doesn't look at edges: the neighbor west of the origin exists as a value", () => {
    expect(neighbor({ x: 0, y: 0 }, "west")).toEqual({ x: -1, y: 0 });
  });

  it("going and coming back describes the same position", () => {
    const p: Position = { x: 3, y: 2 };
    expect(samePosition(neighbor(neighbor(p, "north"), opposite("north")), p)).toBe(true);
  });

  it("a color is a value like any other", () => {
    const favorite: Color = "green";
    expect(favorite).toBe("green");
  });
});

describe("4.5 · names for values", () => {
  it("a name describes the same value as the expression it names", () => {
    const width = 6;
    const height = 4;
    const cells = width * height;
    expect(cells).toBe(24);
    const northEastCorner: Position = { x: width - 1, y: height - 1 };
    expect(northEastCorner).toEqual({ x: 5, y: 3 });
  });
});
