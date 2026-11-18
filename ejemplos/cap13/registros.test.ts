// Everything chapter 13 shows: the code of every ```ts id=…``` block is a verbatim piece of
// garden.ts (or of Rune, for the blocks that show Rune's own code), and every output the chapter
// shows in a ```text salida=…``` block comes from here.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { at, emptyGrid, sameValue } from "rune";
import { extraerBloques, interpretar } from "../../interactivo/src/bloques.ts";
import { outputInBook } from "../libro.ts";
import * as garden from "./garden.ts";

const chapter = "13-registros.md";

function read(relative: string): string {
  return readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");
}

/** A record as the chapter writes it: `{ crop: "none", days: 0, watered: false }`. */
function show(value: object): string {
  const fields = Object.entries(value).map(([k, v]) => `${k}: ${typeof v === "string" ? JSON.stringify(v) : String(v)}`);
  return `{ ${fields.join(", ")} }`;
}

describe("the chapter's code is the code that runs", () => {
  const sources = [read("./garden.ts"), read("../../rune/src/grid.ts"), read("../../rune/src/text.ts"), read("../../rune/src/cursor.ts")];
  const blocks = extraerBloques(read(`../../libro/${chapter}`)).filter((b) => {
    const tag = interpretar(b.info);
    return tag.tipo === "comun" && tag.lenguaje === "ts" && /\bid=/.test(b.info);
  });

  it("there are blocks with an id", () => {
    expect(blocks.length).toBeGreaterThan(10);
  });

  for (const b of blocks) {
    it(`block ${b.info} (line ${b.linea}) is a verbatim piece of the examples or of Rune`, () => {
      expect(sources.some((s) => s.includes(b.contenido))).toBe(true);
    });
  }
});

describe("13.4 · records in, records out", () => {
  it("nextDay(water(sow(\"tomato\"))) is a tomato of 1 day, dry", () => {
    expect(garden.nextDay(garden.water(garden.sow("tomato")))).toEqual({ crop: "tomato", days: 1, watered: false });
  });

  it("water doesn't change the plot it gets", () => {
    const p = garden.sow("carrot");
    garden.water(p);
    expect(p).toEqual({ crop: "carrot", days: 0, watered: false });
  });

  it("the two ways of writing water describe the same plot", () => {
    const p: garden.Plot = { crop: "lettuce", days: 2, watered: false };
    expect(garden.waterShort(p)).toEqual(garden.water(p));
  });

  it("two lettuces just sown have the same content, and === says false", () => {
    expect(garden.same).toBe(false);
    expect(sameValue(garden.a, garden.b)).toBe(true);
    expect(garden.water(garden.emptyPlot) === garden.water(garden.emptyPlot)).toBe(false);
  });

  it("isReady and daysToHarvest", () => {
    expect(garden.isReady({ crop: "lettuce", days: 3, watered: false })).toBe(true);
    expect(garden.isReady({ crop: "tomato", days: 4, watered: false })).toBe(false);
    expect(garden.isReady({ crop: "none", days: 9, watered: false })).toBe(false);
  });
});

describe("13.5 · the grid is yours", () => {
  it("the example garden", () => {
    expect(garden.gardenToText(garden.exampleGarden())).toBe(outputInBook(chapter, "huerta-del-ejemplo"));
  });

  it("after three days of watering", () => {
    let g = garden.exampleGarden();
    for (let i = 0; i < 3; i++) g = garden.oneDay(g);
    expect(garden.gardenToText(g)).toBe(outputInBook(chapter, "huerta-tres-dias"));
    expect(garden.readyCount(g)).toBe(2);
    expect(garden.readyCountWithPositions(g)).toBe(2);
  });

  it("the example garden doesn't change when a day goes by", () => {
    const g = garden.exampleGarden();
    garden.oneDay(g);
    expect(garden.gardenToText(g)).toBe(outputInBook(chapter, "huerta-del-ejemplo"));
  });
});

describe("13.6 · the grid of marks was a particular case", () => {
  it("a cell of an empty grid of marks is a record of four zeros", () => {
    expect(show(at(emptyGrid(2, 2), { x: 0, y: 0 }))).toBe(outputInBook(chapter, "celda-de-marcas"));
  });
});

describe("13.7 · the compiler looks at the shape", () => {
  it("a Spot passes for a Position, and reads the bottom row", () => {
    expect(show(at(garden.exampleGarden(), garden.planned))).toBe(outputInBook(chapter, "lugar-equivocado"));
  });

  it("with toPosition, the plan finds its lettuce", () => {
    const g = garden.exampleGarden();
    expect(at(g, garden.toPosition(g, { column: 1, rowFromTop: 0 }))).toEqual({ crop: "lettuce", days: 0, watered: false });
  });
});

describe("13.8 · the copy that takes too much", () => {
  it("{ ...plot, crop: \"none\" } is drawn like empty soil and isn't empty soil", () => {
    const harvested: garden.Plot = { ...{ crop: "lettuce", days: 5, watered: true }, crop: "none" };
    expect(garden.plotToText(harvested)).toBe(garden.plotToText(garden.emptyPlot));
    expect(harvested).not.toEqual(garden.emptyPlot);
  });
});
