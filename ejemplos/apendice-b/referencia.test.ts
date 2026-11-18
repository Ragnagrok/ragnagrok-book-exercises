// Appendix B is a reference of Rune's public API. This test keeps it from drifting away from
// the code:
//
//   1. Every declaration in a ```ts firmas``` block of the appendix appears word for word in
//      rune/src (comments and spacing aside), preceded by `export`.
//   2. Every name it declares is exported by "rune" (or by "rune/arbitraries", if it lives in
//      arbitraries.ts), and every value is there when the program runs.
//   3. Every export of "rune" and of "rune/arbitraries" is in the appendix, once.
//   4. The text-format example the appendix shows is what `toText` writes, and `fromText`
//      reads it back.
//
// A declaration may skip part of the code with a line that only says `// …`: the pieces
// before and after it must appear in that order.
/// <reference types="node" />
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as rune from "rune";
import * as arbitraries from "rune/arbitraries";
import { emptyGrid, fromText, sameGrid, toText, update, withCursor, type Grid, type Marks } from "rune";
import { extraerBloques } from "../../interactivo/src/bloques.ts";
import { outputInBook } from "../libro.ts";

const appendix = "apendice-b-rune.md";

function read(relative: string): string {
  return readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");
}

/** Code without comments and with all spacing collapsed to one space. */
function normalize(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|\s)\/\/[^\n]*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const sourceDir = "../../rune/src/";
const sources = readdirSync(fileURLToPath(new URL(sourceDir, import.meta.url)))
  .filter((f) => f.endsWith(".ts"))
  .map((file) => ({ file, code: normalize(read(sourceDir + file)) }));

/** The names `index.ts` exports, values and types. */
function indexExports(): Set<string> {
  const names = new Set<string>();
  for (const m of read(sourceDir + "index.ts").matchAll(/export (?:type )?\{([^}]*)\} from/g)) {
    for (const n of m[1].split(",")) names.add(n.trim());
  }
  return names;
}

/** The names `arbitraries.ts` exports. */
function arbitrariesExports(): Set<string> {
  const names = new Set<string>();
  for (const m of read(sourceDir + "arbitraries.ts").matchAll(/^export (?:const|function|interface|type) (\w+)/gm)) {
    names.add(m[1]);
  }
  return names;
}

interface Declaration {
  readonly text: string;
  readonly name: string;
  readonly kind: string;
  readonly pieces: readonly string[];
}

/** The declarations of the appendix: each block of `ts firmas`, split by blank lines. */
function declarations(): Declaration[] {
  const blocks = extraerBloques(read(`../../libro/${appendix}`)).filter((b) => b.info === "ts firmas");
  const found: Declaration[] = [];
  for (const b of blocks) {
    for (const text of b.contenido.split(/\n\s*\n/)) {
      if (text.trim() === "") continue;
      const pieces = text.split(/^\s*\/\/ …\s*$/m).map(normalize);
      const header = /^(function|const|type|interface|class) (\w+)/.exec(pieces[0] ?? "");
      if (header === null) throw new Error(`can't tell what this declares:\n${text}`);
      found.push({ text, kind: header[1], name: header[2], pieces });
    }
  }
  return found;
}

/** Where the declaration is written in rune/src, or undefined if it isn't, word for word. */
function whereIs(d: Declaration): string | undefined {
  const [first, ...rest] = d.pieces;
  const candidates = [first, first.replace(/;$/, "")].map((p) => `export ${p}`);
  for (const s of sources) {
    for (const c of candidates) {
      let from = s.code.indexOf(c);
      if (from < 0) continue;
      from += c.length;
      let all = true;
      for (const piece of rest) {
        const i = s.code.indexOf(piece, from);
        if (i < 0) {
          all = false;
          break;
        }
        from = i + piece.length;
      }
      if (all) return s.file;
    }
  }
  return undefined;
}

describe("appendix B lists Rune as it is", () => {
  const listed = declarations();
  const fromIndex = indexExports();
  const fromArbitraries = arbitrariesExports();

  it("lists a reasonable number of declarations", () => {
    expect(listed.length).toBeGreaterThan(40);
  });

  for (const d of listed) {
    it(`${d.name} is written in rune/src exactly as the appendix shows it, and is exported`, () => {
      const file = whereIs(d);
      expect(file, `not found word for word in rune/src:\n${d.text}`).toBeDefined();
      const exported = file === "arbitraries.ts" ? fromArbitraries : fromIndex;
      expect(exported.has(d.name), `${d.name} isn't exported by ${file === "arbitraries.ts" ? '"rune/arbitraries"' : '"rune"'}`).toBe(true);
      if (d.kind === "function" || d.kind === "const" || d.kind === "class") {
        const module = file === "arbitraries.ts" ? Object.keys(arbitraries) : Object.keys(rune);
        expect(module).toContain(d.name);
      }
    });
  }

  it('every export of "rune" and of "rune/arbitraries" is in the appendix, once', () => {
    const names = listed.map((d) => d.name).sort();
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual([...fromIndex, ...fromArbitraries].sort());
  });
});

describe("the text format", () => {
  /** The example grid of the appendix. */
  function example(): Grid<Marks> {
    const put = (g: Grid<Marks>, x: number, y: number, m: Partial<Marks>): Grid<Marks> =>
      update(g, { x, y }, (previous) => ({ ...previous, ...m }));
    let g = emptyGrid(4, 3);
    g = put(g, 0, 2, { red: 2, blue: 1 });
    g = put(g, 2, 2, { green: 1, blue: 3 });
    g = put(g, 1, 1, { black: 1 });
    g = put(g, 3, 0, { green: 4 });
    return withCursor(g, { x: 1, y: 1 });
  }

  it("is what toText writes", () => {
    expect(toText(example())).toBe(outputInBook(appendix, "formato"));
  });

  it("is read back by fromText", () => {
    expect(sameGrid(fromText(outputInBook(appendix, "formato")), example())).toBe(true);
  });

  it("can be written by hand, with only the bars", () => {
    expect(sameGrid(fromText(outputInBook(appendix, "a-mano")), example())).toBe(true);
  });
});
