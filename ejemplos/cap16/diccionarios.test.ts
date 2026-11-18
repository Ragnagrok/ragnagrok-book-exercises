// Chapter 16. Every `ts id=…` block of the chapter is a verbatim piece of diccionarios.ts, and
// every `text salida=…` block is what these tests produce.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { noMarks, type Color, type Position } from "rune";
import { extraerBloques } from "../../interactivo/src/bloques.ts";
import { outputInBook } from "../libro.ts";
import * as L from "../cap15/listas.ts";
import * as D from "./diccionarios.ts";

const chapter = "16-diccionarios.md";
const path = (r: string): string => fileURLToPath(new URL(r, import.meta.url));
const source = readFileSync(path("./diccionarios.ts"), "utf8");
const blocks = extraerBloques(readFileSync(path(`../../libro/${chapter}`), "utf8"));

/** Lines aligned in two columns, the way the chapter shows small results. */
function table(rows: readonly (readonly [string, string])[]): string {
  const width = Math.max(...rows.map(([k]) => k.length));
  return rows.map(([k, v]) => `${k.padEnd(width)}  ${v}`).join("\n");
}

const codeBlocks = blocks.filter((b) => /^ts\s/.test(b.info) && b.info.split(/\s+/).some((w) => w.startsWith("id=")));

test("the chapter has its code blocks", () => {
  expect(codeBlocks.length).toBeGreaterThanOrEqual(12);
});

for (const b of codeBlocks) {
  test(`block ${b.info} is a piece of diccionarios.ts`, () => {
    expect(source.includes(b.contenido)).toBe(true);
  });
}

test("a set of colors", () => {
  const shown = table([
    ["used.size", String(D.used.size)],
    ['used.has("red")', String(D.used.has("red"))],
    ['used.has("green")', String(D.used.has("green"))],
  ]);
  expect(shown).toBe(outputInBook(chapter, "conjunto-basico"));
  expect([...D.used]).toEqual(["red", "blue"]);
  expect(D.distinctColors(["red", "blue", "red"])).toBe(2);
});

test("a dictionary by label", () => {
  const byLabel = D.indexByLabel(L.weeks);
  expect(byLabel.get("W3")).toEqual({ label: "W3", rainyDays: 2, maxTemp: 21 });
  expect(byLabel.get("W9")).toBeUndefined();
  const repeated = D.indexByLabel([...L.weeks, { label: "W1", rainyDays: 7, maxTemp: 10 }]);
  expect(repeated.get("W1")?.rainyDays).toBe(7);
});

test("counting", () => {
  const counts = D.tally(["red", "blue", "red", "green", "red"]);
  const shown = table([
    ['counts.get("red")', String(counts.get("red"))],
    ['counts.get("black")', String(counts.get("black"))],
    ["counts.size", String(counts.size)],
  ]);
  expect(shown).toBe(outputInBook(chapter, "contar"));
  expect(D.tallyAll(["red", "blue", "red"])).toEqual({ blue: 1, black: 0, red: 2, green: 0 });
  expect(D.tallyAll([])).toEqual(noMarks);
  expect(D.tally([]).size).toBe(0);
});

test("positions as keys don't work", () => {
  const shown = table([
    ["visited.size", String(D.visited.size)],
    ["visited.has({ x: 0, y: 0 })", String(D.visited.has({ x: 0, y: 0 }))],
  ]);
  expect(shown).toBe(outputInBook(chapter, "objetos-como-claves"));
});

test("text keys do", () => {
  const shown = table([
    ["new Set([keyOf({ x: 0, y: 0 }), keyOf({ x: 0, y: 0 })]).size", String(new Set([D.keyOf({ x: 0, y: 0 }), D.keyOf({ x: 0, y: 0 })]).size)],
    ["new Set([keyOf({ x: 0, y: 0 })]).has(keyOf({ x: 0, y: 0 }))", String(new Set([D.keyOf({ x: 0, y: 0 })]).has(D.keyOf({ x: 0, y: 0 })))],
  ]);
  expect(shown).toBe(outputInBook(chapter, "claves-de-texto"));
  expect(D.keyOf({ x: 3, y: 1 })).toBe("3,1");
  // The key without a comma confuses (1, 12) and (11, 2).
  const noComma = (p: Position): string => `${p.x}${p.y}`;
  expect(noComma({ x: 1, y: 12 })).toBe(noComma({ x: 11, y: 2 }));
  expect(D.keyOf({ x: 1, y: 12 })).not.toBe(D.keyOf({ x: 11, y: 2 }));
});

test("the sparse level: same drawing as chapter 15, same answers", () => {
  const sparse = D.toSparse(L.level);
  const drawing = D.drawSparse(sparse);
  expect(drawing).toBe(L.drawLevel(L.level));
  expect(drawing).toBe(outputInBook(chapter, "nivel-disperso"));
  expect(D.isFree(sparse, { x: 1, y: 1 })).toBe(false);
  expect(D.isFree(sparse, { x: 1, y: 0 })).toBe(true);
  expect(D.won(sparse)).toBe(false);
  expect(D.won({ ...sparse, boxes: new Set<string>() })).toBe(true);
});

test("copying instead of changing", () => {
  const moved = D.moveBox(D.toSparse(L.level).boxes, { x: 1, y: 1 }, { x: 2, y: 1 });
  expect([...moved].sort()).toEqual(["2,1", "3,1"]);
  const before: ReadonlyMap<Color, number> = new Map<Color, number>([["red", 1]]);
  const after = D.countOne(before, "red");
  const shown = table([
    ['before.get("red")', String(before.get("red"))],
    ['countOne(before, "red").get("red")', String(after.get("red"))],
    ['before.get("red") after', String(before.get("red"))],
  ]);
  expect(shown).toBe(outputInBook(chapter, "copiar-no-cambia"));
});
