// Chapter 15. Two kinds of checks:
//   - every `ts id=…` block of the chapter is a verbatim piece of listas.ts, so the code the
//     chapter shows compiles (tsc covers listas.ts) and is the code these tests run;
//   - every `text salida=…` block is what these tests produce.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { extraerBloques } from "../../interactivo/src/bloques.ts";
import { asShown, outputInBook, runFromBook } from "../libro.ts";
import * as L from "./listas.ts";

const chapter = "15-listas.md";
const path = (r: string): string => fileURLToPath(new URL(r, import.meta.url));
const source = readFileSync(path("./listas.ts"), "utf8");
const blocks = extraerBloques(readFileSync(path(`../../libro/${chapter}`), "utf8"));

/** Lines aligned in two columns, the way the chapter shows small results. */
function table(rows: readonly (readonly [string, string])[]): string {
  const width = Math.max(...rows.map(([k]) => k.length));
  return rows.map(([k, v]) => `${k.padEnd(width)}  ${v}`).join("\n");
}

const codeBlocks = blocks.filter((b) => /^ts\s/.test(b.info) && b.info.split(/\s+/).some((w) => w.startsWith("id=")) && !b.info.includes("ejecutable"));

test("the chapter has its code blocks", () => {
  expect(codeBlocks.length).toBeGreaterThanOrEqual(12);
});

for (const b of codeBlocks) {
  test(`block ${b.info} is a piece of listas.ts`, () => {
    expect(source.includes(b.contenido)).toBe(true);
  });
}

test("reading outside the list", () => {
  const r: readonly number[] = L.rain;
  const shown = table([
    ["rain[3]", String(r[3])],
    ["rain[4]", String(r[4])],
    ["rain[4] + 1", String(r[4] + 1)],
  ]);
  expect(shown).toBe(outputInBook(chapter, "fuera-de-rango"));
});

test("the totals", () => {
  expect(L.totalRain(L.rain)).toBe(6);
  expect(L.totalRainByIndex(L.rain)).toBe(6);
  expect(L.totalRain([])).toBe(0);
  expect(table([["totalRainFencePost([1, 3, 2, 0])", String(L.totalRainFencePost([1, 3, 2, 0]))]])).toBe(
    outputInBook(chapter, "suma-con-postes"),
  );
});

test("building lists", () => {
  const fiveWeeks = [...L.rain, 4];
  expect(fiveWeeks).toEqual([1, 3, 2, 0, 4]);
  expect(L.rain).toEqual([1, 3, 2, 0]);
  const result: number[] = [];
  result.push(7);
  expect(result).toEqual([7]);
  expect(L.rain[1]).toBe(3);
  expect(L.rain.length).toBe(4);
  expect(L.rain.at(-1)).toBe(0);
});

test("loading the data on the grid", () => {
  const r = runFromBook(chapter, "cargar-datos");
  expect(r.kind).toBe("ok");
  expect(asShown(r)).toBe(outputInBook(chapter, "cargar-datos"));
});

test("map, filter, reduce, by hand and as methods", () => {
  expect(L.dryDaysByHand(L.rain)).toEqual([6, 4, 5, 7]);
  expect(L.mapList(L.rain, (days) => 7 - days)).toEqual([6, 4, 5, 7]);
  expect(L.rain.map((days) => 7 - days)).toEqual([6, 4, 5, 7]);
  expect(L.filterList(L.rain, (days) => days >= 2)).toEqual([3, 2]);
  expect(L.rain.filter((days) => days >= 2)).toEqual([3, 2]);
  expect(L.reduceList(L.rain, (sum: number, days) => sum + days, 0)).toBe(6);
  expect(L.rain.reduce((sum, days) => sum + days, 0)).toBe(6);
});

test("searching and asking", () => {
  expect(L.findFirst(L.rain, (d) => d > 1)).toBe(3);
  expect(L.findFirst(L.rain, (d) => d > 5)).toBeUndefined();
  expect(L.rain.some((days) => days === 0)).toBe(true);
  expect(L.rain.every((days) => days < 7)).toBe(true);
  const none: number[] = [];
  expect(none.some((x) => x > 0)).toBe(false);
  expect(none.every((x) => x > 0)).toBe(true);
  expect(L.rain.includes(3)).toBe(true);
  expect(L.rain.findIndex((d) => d > 5)).toBe(-1);
});

test("lists of records", () => {
  const shown = table([
    ["rainyLabels(weeks)", JSON.stringify(L.rainyLabels(L.weeks))],
    ["totalRainyDays(weeks)", String(L.totalRainyDays(L.weeks))],
  ]);
  expect(shown).toBe(outputInBook(chapter, "etiquetas-y-total"));
});

test("the level made of lists", () => {
  expect(L.drawLevel(L.level)).toBe(outputInBook(chapter, "nivel-en-listas"));
  expect(L.isFree(L.level, { x: 1, y: 1 })).toBe(false);
  expect(L.isFree(L.level, { x: 1, y: 0 })).toBe(true);
});

test("the agent's middleValue sorts the caller's list", () => {
  const rain = [1, 3, 2, 0];
  const before = JSON.stringify(rain);
  const middle = L.middleValue(rain);
  const shown = table([
    ["rain before", before],
    ["middleValue(rain)", String(middle)],
    ["rain after", JSON.stringify(rain)],
  ]);
  expect(shown).toBe(outputInBook(chapter, "mitad-muta"));
  const untouched = [1, 3, 2, 0];
  expect(L.middleValueOfCopy(untouched)).toBe(2);
  expect(untouched).toEqual([1, 3, 2, 0]);
});

test("sort without a comparison sorts as text", () => {
  expect(table([["[10, 9, 1].sort()", JSON.stringify([10, 9, 1].sort())]])).toBe(outputInBook(chapter, "orden-por-defecto"));
});

test("reduce with no initial value on an empty list", () => {
  const none: number[] = [];
  let shown = "it didn't throw";
  try {
    none.reduce((sum, days) => sum + days);
  } catch (e) {
    shown = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  }
  expect(shown).toBe(outputInBook(chapter, "reduce-vacia"));
});
