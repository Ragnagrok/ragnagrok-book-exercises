// Everything chapter 14 shows: the code of every ```ts id=…``` block is a verbatim piece of
// plot.ts, connection.ts or invoice.ts (or of Rune, for the blocks that show Rune's own code),
// and every output the chapter shows in a ```text salida=…``` block comes from here.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { map } from "rune";
import { extraerBloques, interpretar } from "../../interactivo/src/bloques.ts";
import { outputInBook } from "../libro.ts";
import * as connection from "./connection.ts";
import * as invoice from "./invoice.ts";
import * as garden from "./plot.ts";

const chapter = "14-variantes.md";

function read(relative: string): string {
  return readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");
}

/** A record as the chapter writes it: `{ kind: "empty", days: 3 }`. */
function show(value: object): string {
  const fields = Object.entries(value).map(([k, v]) => `${k}: ${typeof v === "string" ? JSON.stringify(v) : String(v)}`);
  return `{ ${fields.join(", ")} }`;
}

describe("the chapter's code is the code that runs", () => {
  const sources = ["./plot.ts", "./connection.ts", "./invoice.ts", "../../rune/src/cursor.ts", "../../rune/src/judge.ts"].map(read);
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

  it("the switch the lint rejects is the one in rechazados/default-que-tapa.ts", () => {
    const rejected = read("./rechazados/default-que-tapa.ts");
    const shown = extraerBloques(read(`../../libro/${chapter}`)).find((b) => b.info === "ts" && b.contenido.includes('type Status = "draft"'));
    expect(shown).toBeDefined();
    expect(rejected.includes(shown?.contenido ?? "missing")).toBe(true);
  });
});

describe("14.3 · the garden as a variant", () => {
  it("the example garden, with a path", () => {
    expect(garden.gardenToText(garden.exampleGarden())).toBe(outputInBook(chapter, "huerta-con-camino"));
  });

  it("watering leaves soil and paths alone", () => {
    expect(garden.water(garden.emptyPlot)).toEqual({ kind: "empty" });
    expect(garden.water(garden.path)).toEqual({ kind: "path" });
    expect(garden.water(garden.sow("tomato"))).toEqual({ kind: "growing", crop: "tomato", days: 0, watered: true });
  });

  it("only watered plants grow", () => {
    expect(garden.nextDay({ kind: "growing", crop: "tomato", days: 3, watered: false })).toEqual({ kind: "growing", crop: "tomato", days: 3, watered: false });
    expect(garden.nextDay({ kind: "growing", crop: "tomato", days: 3, watered: true })).toEqual({ kind: "growing", crop: "tomato", days: 4, watered: false });
  });

  it("after three days the lettuces are ready, and harvesting leaves exactly empty soil", () => {
    let g = garden.exampleGarden();
    for (let i = 0; i < 3; i++) g = garden.oneDay(g);
    const harvested = map(g, garden.harvest);
    expect(harvested.rows[2]?.[0]).toEqual({ kind: "empty" });
    expect(harvested.rows[1]?.[3]).toEqual({ kind: "growing", crop: "tomato", days: 3, watered: false });
  });
});

describe("14.6 · the connection", () => {
  it("the record has 8 shapes, and 3 are legal", () => {
    const mark = (present: boolean): string => (present ? "yes" : "-");
    const lines = ["isConnected  socket  lastError  legal"];
    for (const isConnected of [false, true]) {
      for (const hasSocket of [false, true]) {
        for (const hasError of [false, true]) {
          let f: connection.ConnectionFlags = { isConnected };
          if (hasSocket) f = { ...f, socket: 3 };
          if (hasError) f = { ...f, lastError: "timeout" };
          const legal = connection.isLegal(f) ? "yes" : "no";
          lines.push(`${String(isConnected).padEnd(13)}${mark(hasSocket).padEnd(8)}${mark(hasError).padEnd(11)}${legal}`);
        }
      }
    }
    expect(lines.join("\n")).toBe(outputInBook(chapter, "formas-de-conexion"));
  });

  it("every state has a legal record", () => {
    const states: connection.Connection[] = [
      { kind: "disconnected" },
      { kind: "connecting", attempt: 2 },
      { kind: "connected", socket: 7 },
      { kind: "failed", error: "timeout" },
    ];
    for (const s of states) expect(connection.isLegal(connection.toFlags(s))).toBe(true);
    expect(states.map(connection.describeConnection)).toEqual(["disconnected", "connecting, attempt 2", "connected on socket 7", "failed: timeout"]);
  });
});

describe("14.6 · the invoice", () => {
  it("one line per state", () => {
    const draft: invoice.Draft = { kind: "draft", customer: "Ana", cents: 150000 };
    const issued = invoice.issue(draft, 17);
    const all: invoice.Invoice[] = [draft, issued, invoice.pay(issued, "2026-11-16"), invoice.voidInvoice(issued, "duplicated")];
    expect(all.map(invoice.statusLine).join("\n")).toBe(outputInBook(chapter, "lineas-de-facturas"));
  });
});

describe("14.7 · what the type doesn't close", () => {
  it("the sloppy harvest compiles and leaves leftovers behind an empty kind", () => {
    const result = garden.sloppyHarvest({ kind: "growing", crop: "lettuce", days: 3, watered: true });
    expect(show(result)).toBe(outputInBook(chapter, "cosecha-descuidada"));
    expect(result.kind).toBe("empty");
    expect(result).not.toEqual(garden.emptyPlot);
  });
});
