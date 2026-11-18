// Chapter 18's claims. Every ```ts id=…``` block of the chapter is a verbatim piece of a file
// (of this folder, or of Rune), and every ```text salida=…``` block is an output computed here.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { Failure, emptyGrid, run, sameValue } from "rune";
import { extraerBloques } from "../../interactivo/src/bloques.ts";
import { asShown, outputInBook, runFromBook } from "../libro.ts";
import { TicketMachine } from "./ticket-machine.ts";
import { CountedTicketMachine, CountingTicketMachine } from "./counting.ts";
import { marks, press, type Stamp } from "./stamps-variant.ts";
import { SoftTicketMachine, restore } from "./soft-private.ts";

const chapter = "18-objetos.md";
const here = (f: string): string => readFileSync(fileURLToPath(new URL(f, import.meta.url)), "utf8");

function block(id: string): string {
  const found = extraerBloques(here(`../../libro/${chapter}`)).filter((b) => b.info.split(/\s+/).includes(`id=${id}`));
  expect(found.length).toBe(1);
  return found[0]?.contenido ?? "";
}

describe("the chapter's code blocks are the files", () => {
  const pieces: readonly (readonly [string, string])[] = [
    ["cursor", "../../rune/src/cursor.ts"],
    ["turnero", "ticket-machine.ts"],
    ["counting", "counting.ts"],
    ["counted", "counting.ts"],
    ["stamps-variant", "stamps-variant.ts"],
    ["press-without-cross", "rechazados/press-without-cross.ts"],
    ["soft-private", "soft-private.ts"],
  ];
  for (const [id, file] of pieces) {
    test(`${id} is a piece of ${file}`, () => {
      expect(here(file)).toContain(block(id));
    });
  }
});

describe("18.2 · a class and its objects", () => {
  test("the bakery's ticket machine, step by step", () => {
    const bakery = new TicketMachine("bakery");
    const seen = [bakery.take(), bakery.take(), bakery.take(), bakery.call(), bakery.waiting()];
    expect(seen).toEqual([1, 2, 3, 1, 2]);
    expect(bakery.takeMany(2)).toEqual([4, 5]);
    expect(bakery.waiting()).toBe(4);
  });

  test("calling with nobody waiting fails with a reason", () => {
    expect(() => new TicketMachine("bakery").call()).toThrow(new Failure("nobody is waiting"));
    expect(() => new TicketMachine("")).toThrow(new Failure("a ticket machine needs the name of its place"));
  });
});

describe("18.3 · identity and equality", () => {
  test("two ticket machines with the same fields are two ticket machines", () => {
    const bakery = new TicketMachine("bakery");
    const pharmacy = new TicketMachine("bakery");
    bakery.take();
    expect(bakery === pharmacy).toBe(false);
    expect(pharmacy.waiting()).toBe(0);
  });

  test("two names for the same ticket machine see the same changes", () => {
    const bakery = new TicketMachine("bakery");
    const counter = bakery;
    counter.take();
    expect(bakery.waiting()).toBe(1);
    expect(bakery === counter).toBe(true);
  });

  test("equality by fields doesn't see private fields: toEqual and sameValue say yes", () => {
    const a = new TicketMachine("bakery");
    const b = new TicketMachine("bakery");
    b.takeMany(5);
    expect(a.waiting()).toBe(0);
    expect(b.waiting()).toBe(5);
    expect(a).toEqual(b);
    expect(a).toStrictEqual(b);
    expect(sameValue(a, b)).toBe(true);
    expect(JSON.stringify(b)).toBe('{"place":"bakery"}');
  });
});

describe("18.4 · private and #", () => {
  test("with private, a bracket reaches the field anyway", () => {
    const t = new SoftTicketMachine();
    restore(t, 100);
    expect(t.take()).toBe(101);
    expect(Object.keys(t)).toEqual(["issued"]);
  });
});

describe("18.2 · this", () => {
  test("a method taken off its object loses `this`", () => {
    const bakery = new TicketMachine("bakery");
    const take = bakery.take;
    let message = "";
    try {
      take();
    } catch (e) {
      message = String(e);
    }
    expect(message).toBe(outputInBook(chapter, "this-perdido"));
  });

  test("an arrow that calls the method keeps it", () => {
    const bakery = new TicketMachine("bakery");
    const take = (): number => bakery.take();
    expect(take()).toBe(1);
  });
});

describe("18.6 · stamps through an interface", () => {
  test("pressInARow on an 11 by 3 grid", () => {
    const r = runFromBook(chapter, "sellos");
    expect(r.kind).toBe("ok");
    expect(asShown(r)).toBe(outputInBook(chapter, "sellos"));
  });
});

describe("18.7 · inheritance and its costs", () => {
  test("the subclass counts a group of three as six; the wrapper counts three", () => {
    const inherited = new CountingTicketMachine("bakery");
    inherited.takeMany(3);
    const wrapped = new CountedTicketMachine("bakery");
    wrapped.takeMany(3);
    expect(`extends: ${inherited.given()}\nwraps:   ${wrapped.given()}`).toBe(outputInBook(chapter, "contar-de-mas"));
    expect(inherited.waiting()).toBe(3);
    expect(wrapped.waiting()).toBe(3);
  });

  test("Rune's Failure is an Error, and run recognizes it with instanceof", () => {
    const f = new Failure("x");
    expect(f instanceof Error).toBe(true);
    expect(f.message).toBe("failure: x");
  });
});

describe("18.8 · the variant version", () => {
  test("press puts exactly marks(s) marks, for every stamp", () => {
    const stamps: readonly Stamp[] = [
      { kind: "dot", color: "red" },
      { kind: "bar", color: "blue", length: 3 },
      { kind: "frame", color: "green", width: 3, height: 3 },
    ];
    for (const s of stamps) {
      const r = run((c) => press(c, s), emptyGrid(4, 4));
      expect(r.kind).toBe("ok");
      const total = r.grid.rows.flat().reduce((n, m) => n + m.red + m.blue + m.green + m.black, 0);
      expect(total).toBe(marks(s));
      expect(r.grid.cursor).toEqual({ x: 0, y: 0 });
    }
  });
});
