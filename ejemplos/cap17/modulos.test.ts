// Chapter 17's claims. Every ```ts id=…``` block of the chapter is a verbatim piece of a file of
// this folder, and every ```text salida=…``` block is an output computed here.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { Failure, type Position } from "rune";
import { extraerBloques } from "../../interactivo/src/bloques.ts";
import { outputInBook } from "../libro.ts";
import * as deep from "./garden.ts";
import * as onMap from "./garden-map.ts";
import * as shallow from "./shallow/garden.ts";
import { harvestRow } from "./harvest-row.ts";
import { harvestRow as shallowHarvestRow } from "./shallow/harvest-row.ts";
import { threeDays } from "./main.ts";
import { ripeTomatoAt } from "./forged.ts";

const chapter = "17-modulos.md";
const here = (f: string): string => readFileSync(fileURLToPath(new URL(f, import.meta.url)), "utf8");

function block(id: string): string {
  const found = extraerBloques(here(`../../libro/${chapter}`)).filter((b) => b.info.split(/\s+/).includes(`id=${id}`));
  expect(found.length).toBe(1);
  return found[0]?.contenido ?? "";
}

/** A garden and its basket, the way the chapter shows them. */
function shown(drawing: string, basket: number): string {
  return `${drawing}\nbasket: ${basket}`;
}

describe("the chapter's code blocks are the files", () => {
  const pieces: readonly (readonly [string, string])[] = [
    ["garden", "garden.ts"],
    ["main", "main.ts"],
    ["harvest-row", "harvest-row.ts"],
    ["shallow-harvest-row", "shallow/harvest-row.ts"],
    ["garden-map-rep", "garden-map.ts"],
    ["forged", "forged.ts"],
    ["harvest-row-on-map", "rechazados/harvest-row-on-map.ts"],
    ["imports-a-helper", "rechazados/imports-a-helper.ts"],
  ];
  for (const [id, file] of pieces) {
    test(`${id} is a piece of ${file}`, () => {
      expect(here(file)).toContain(block(id));
    });
  }
});

describe("17.1 · the program that uses the module", () => {
  test("three days in the garden", () => {
    expect(shown(deep.draw(threeDays()), deep.harvested(threeDays()))).toBe(outputInBook(chapter, "tres-dias"));
    expect(deep.readyCount(threeDays())).toBe(2);
  });
});

describe("17.3 · the rules live in one place", () => {
  /** The same garden, built with the shallow module the way its users build one. */
  function threeDaysShallow(): shallow.Garden {
    let g = shallow.emptyGarden(4, 3);
    const grown = (crop: shallow.Crop): shallow.Plot => ({ kind: "growing", crop: crop, days: 3, watered: false });
    g = shallow.setPlot(g, { x: 0, y: 2 }, grown("lettuce"));
    g = shallow.setPlot(g, { x: 1, y: 2 }, grown("lettuce"));
    g = shallow.setPlot(g, { x: 3, y: 1 }, grown("tomato"));
    g = shallow.setPlot(g, { x: 2, y: 0 }, grown("carrot"));
    return g;
  }

  test("both modules draw the same garden", () => {
    expect(shallow.draw(threeDaysShallow())).toBe(deep.draw(threeDays()));
  });

  test("on the shallow module, harvesting row 0 takes a carrot that isn't ready", () => {
    const g = shallowHarvestRow(threeDaysShallow(), 0);
    expect(shown(shallow.draw(g), g.basket)).toBe(outputInBook(chapter, "fila-superficial"));
  });

  test("on the deep module, harvesting row 0 leaves the carrot alone", () => {
    const g = harvestRow(threeDays(), 0);
    expect(shown(deep.draw(g), deep.harvested(g))).toBe(outputInBook(chapter, "fila-profunda"));
    expect(deep.draw(g)).toBe(deep.draw(threeDays()));
  });

  test("and harvesting row 2 takes the two lettuces", () => {
    const g = harvestRow(threeDays(), 2);
    expect(deep.harvested(g)).toBe(2);
  });

  test("the deep module refuses to harvest what isn't ready, with a reason", () => {
    expect(() => deep.harvest(threeDays(), { x: 2, y: 0 })).toThrow(new Failure("nothing ready to harvest at (2, 0)"));
    expect(() => deep.sow(threeDays(), { x: 0, y: 2 }, "tomato")).toThrow(new Failure("(0, 2) is already sown"));
  });
});

describe("17.4 · another representation, the same interface", () => {
  interface GardenModule<G> {
    emptyGarden(width: number, height: number): G;
    width(g: G): number;
    height(g: G): number;
    sow(g: G, p: Position, crop: deep.Crop): G;
    water(g: G, p: Position): G;
    nextDay(g: G): G;
    isReadyAt(g: G, p: Position): boolean;
    harvest(g: G, p: Position): G;
    readyCount(g: G): number;
    harvested(g: G): number;
    draw(g: G): string;
  }

  /** A story told only through the interface; it returns everything a user could observe. */
  function story<G>(m: GardenModule<G>): string[] {
    const seen: string[] = [];
    let g = m.emptyGarden(12, 13);
    g = m.sow(g, { x: 1, y: 12 }, "lettuce");
    g = m.sow(g, { x: 11, y: 2 }, "carrot");
    g = m.sow(g, { x: 0, y: 0 }, "tomato");
    for (let day = 0; day < 4; day++) {
      g = m.water(m.water(g, { x: 1, y: 12 }), { x: 11, y: 2 });
      g = m.water(g, { x: 5, y: 5 });
      g = m.nextDay(g);
      seen.push(`${m.readyCount(g)} ready`);
    }
    g = m.harvest(m.harvest(g, { x: 1, y: 12 }), { x: 11, y: 2 });
    seen.push(m.draw(g), `${m.harvested(g)} harvested`, `${m.width(g)}x${m.height(g)}`);
    for (const attempt of [() => m.harvest(g, { x: 0, y: 0 }), () => m.sow(g, { x: 0, y: 0 }, "carrot"), () => m.water(g, { x: 12, y: 0 })]) {
      try {
        attempt();
        seen.push("no failure");
      } catch (e) {
        seen.push(e instanceof Failure ? e.reason : "not a Failure");
      }
    }
    return seen;
  }

  test("a user of the interface can't tell them apart", () => {
    const a: GardenModule<deep.Garden> = deep;
    const b: GardenModule<onMap.Garden> = onMap;
    expect(story(b)).toEqual(story(a));
  });

  test("main's garden, on the map representation, draws the same", () => {
    let g = onMap.emptyGarden(4, 3);
    g = onMap.sow(g, { x: 0, y: 2 }, "lettuce");
    g = onMap.sow(g, { x: 1, y: 2 }, "lettuce");
    g = onMap.sow(g, { x: 3, y: 1 }, "tomato");
    g = onMap.sow(g, { x: 2, y: 0 }, "carrot");
    for (let day = 0; day < 3; day++) {
      for (const p of [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 3, y: 1 }, { x: 2, y: 0 }]) g = onMap.water(g, p);
      g = onMap.nextDay(g);
    }
    expect(onMap.draw(g)).toBe(deep.draw(threeDays()));
  });
});

describe("17.5 · what TypeScript hides and what it doesn't", () => {
  test("a forged garden gives a ripe tomato on day zero, and the module harvests it", () => {
    const g = ripeTomatoAt(deep.emptyGarden(2, 1), { x: 1, y: 0 });
    expect(deep.isReadyAt(g, { x: 1, y: 0 })).toBe(true);
    const after = deep.harvest(g, { x: 1, y: 0 });
    expect(shown(deep.draw(g), deep.harvested(after))).toBe(outputInBook(chapter, "tomate-falso"));
  });
});

describe("17.3 · what each module exports", () => {
  test("both gardens export eleven values; the deep one hides Plot and daysToHarvest", () => {
    expect(Object.keys(deep).length).toBe(11);
    expect(Object.keys(shallow).length).toBe(11);
    expect(Object.keys(deep)).not.toContain("daysToHarvest");
    expect(Object.keys(shallow)).toContain("setPlot");
  });
});
