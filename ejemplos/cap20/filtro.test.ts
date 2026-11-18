/// <reference types="node" />
// Everything chapter 20 claims about what the compiler accepts, rejects and lets through.
//
// The table of section 20.4 has three columns. "Locked" is checked by check.sh, with the files
// in rechazados/. The other two, without `strict` and with `strict`, are checked here: the
// four mistakes are compiled with the book's TypeScript twice, once with each setting. The
// mistakes are the chapter's own blocks (ts rechazado … id=…) and the files in rechazados/.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { toText } from "rune";
import { archivosDelLibro } from "../../interactivo/generado/archivos.ts";
import { extraerBloques } from "../../interactivo/src/bloques.ts";
import { traducir } from "../../interactivo/src/compilar.ts";
import { evaluarModulo } from "../../interactivo/src/ejecutar.ts";
import { outputInBook, runFromBook } from "../libro.ts";

const chapter = "20-compilador-como-filtro.md";

function fromBook(id: string): string {
  const found = extraerBloques(readFileSync(fileURLToPath(new URL(`../../libro/${chapter}`, import.meta.url)), "utf8")).filter((b) =>
    b.info.split(/\s+/).includes(`id=${id}`),
  );
  const [block] = found;
  if (block === undefined || found.length > 1) throw new Error(`there must be exactly one block with id=${id}, and there are ${found.length}`);
  return block.contenido;
}

function rejectedFile(name: string): string {
  return readFileSync(fileURLToPath(new URL(`./rechazados/${name}`, import.meta.url)), "utf8");
}

/** The error codes the book's TypeScript gives for `source`, with `strict` on or off. */
function errorCodes(source: string, strict: boolean, extra: ts.CompilerOptions = {}): number[] {
  const name = "/case.ts";
  const files: Record<string, string> = { ...archivosDelLibro, [name]: source };
  const exists = (f: string): boolean => Object.hasOwn(files, f);
  const host: ts.CompilerHost = {
    fileExists: exists,
    readFile: (f) => files[f],
    getSourceFile: (f, version) => {
      const text = files[f];
      return text === undefined ? undefined : ts.createSourceFile(f, text, version, true);
    },
    getDefaultLibFileName: () => "/lib/lib.es2022.d.ts",
    getDefaultLibLocation: () => "/lib",
    writeFile: () => undefined,
    getCurrentDirectory: () => "/",
    getCanonicalFileName: (f) => f,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    directoryExists: (d) => Object.keys(files).some((k) => k.startsWith(d.endsWith("/") ? d : `${d}/`)),
    getDirectories: () => [],
  };
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2022.d.ts"],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict,
    noEmit: true,
    skipLibCheck: true,
    types: [],
    baseUrl: "/",
    paths: { rune: ["rune/src/index.ts"] },
    ...extra,
  };
  const program = ts.createProgram([name], options, host);
  const sf = program.getSourceFile(name);
  if (sf === undefined) throw new Error("the case didn't load");
  return [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)].map((d) => d.code);
}

describe("20.4 · four mistakes, without strict and with strict", () => {
  it("1. the forgotten case: accepted without strict, TS2366 with strict", () => {
    expect(errorCodes(fromBook("caso-olvidado"), false)).toEqual([]);
    expect(errorCodes(fromBook("caso-olvidado"), true)).toEqual([2366]);
  });

  it("2. the absent value: accepted without strict, TS2532 with strict", () => {
    expect(errorCodes(fromBook("valor-ausente"), false)).toEqual([]);
    expect(errorCodes(fromBook("valor-ausente"), true)).toEqual([2532]);
  });

  it("2'. its way out, `!`: accepted with and without strict (the linter rejects it)", () => {
    expect(errorCodes(rejectedFile("02-signo-de-exclamacion.ts"), false)).toEqual([]);
    expect(errorCodes(rejectedFile("02-signo-de-exclamacion.ts"), true)).toEqual([]);
  });

  it("3. the hidden effect: accepted with and without strict (and the linter has nothing to say)", () => {
    const block = `import type { Cursor } from "rune";\n${fromBook("efecto-oculto")}`;
    expect(errorCodes(block, false)).toEqual([]);
    expect(errorCodes(block, true)).toEqual([]);
  });

  it("4. the forced conversion, `as`: accepted with and without strict (the linter rejects it)", () => {
    expect(errorCodes(rejectedFile("04-as-de-json.ts"), false)).toEqual([]);
    expect(errorCodes(rejectedFile("04-as-de-json.ts"), true)).toEqual([]);
  });

  it("4, run: the program carries on and shows `undefined`", () => {
    const exported = evaluarModulo(traducir(rejectedFile("04-as-de-json.ts")));
    expect(exported["label"]).toBe("label: undefined");
  });
});

describe("20.2 · what the compiler doesn't see", () => {
  it("the hidden effect: the function that 'counts' takes the marks away", () => {
    const r = runFromBook(chapter, "efecto-oculto");
    expect(r.kind).toBe("ok");
    expect(r.kind === "ok" ? toText(r.grid) : "").toBe(outputInBook(chapter, "efecto-oculto"));
  });

  it("a position outside a list: the type says number, the value is undefined", () => {
    function third(xs: readonly number[]): number {
      return xs[2];
    }
    expect(third([10, 20])).toBeUndefined();
  });

  it("noUncheckedIndexedAccess (not part of strict) does see it", () => {
    const source = "export function third(xs: readonly number[]): number {\n  return xs[2];\n}\n";
    expect(errorCodes(source, true)).toEqual([]);
    expect(errorCodes(source, true, { noUncheckedIndexedAccess: true })).toEqual([2322]);
  });
});

describe("20.3 · unsound on purpose", () => {
  it("a list of cats used as a list of animals lets a dog in, and the program breaks later", () => {
    interface Animal {
      readonly name: string;
    }
    interface Cat extends Animal {
      meow(): string;
    }
    const cats: Cat[] = [];
    const animals: Animal[] = cats;
    animals.push({ name: "Rex" });
    const first = cats[0];
    expect(first?.name).toBe("Rex");
    expect(() => first?.meow()).toThrow(TypeError);
  });

  it("JSON.parse returns any", () => {
    const lib = archivosDelLibro["/lib/lib.es5.d.ts"] ?? "";
    expect(lib).toContain("parse(text: string, reviver?: (this: any, key: string, value: any) => any): any;");
  });

  it("JSON.parse turns 1e999 into Infinity", () => {
    const value: unknown = JSON.parse("1e999");
    expect(value).toBe(Infinity);
  });
});

/**
 * `balanceOf` from a file in rechazados/. The linter rejects those files, but the compiler
 * accepts them, so they can still be run: that's what an agent would get if the door were open.
 */
function balanceFrom(file: string): (code: string, cards: readonly { code: string; balance: number }[]) => unknown {
  const f = evaluarModulo(traducir(rejectedFile(file)))["balanceOf"];
  if (typeof f !== "function") throw new Error(`${file} must export balanceOf`);
  return (code, cards) => {
    const balance: unknown = Reflect.apply(f, undefined, [code, cards]);
    return balance;
  };
}

describe("20.7 · two doors the book's linter closes", () => {
  const cards = [{ code: "A1", balance: 2500 }];

  it("the code the section shows is the code of those files", () => {
    expect(rejectedFile("08-con-motivo.ts")).toContain(fromBook("con-motivo"));
    expect(rejectedFile("09-con-permiso.ts")).toContain(fromBook("con-permiso"));
  });

  it("@ts-expect-error with a reason: it compiles, and a missing card throws a TypeError", () => {
    expect(errorCodes(rejectedFile("08-con-motivo.ts"), true)).toEqual([]);
    const withAReason = balanceFrom("08-con-motivo.ts");
    expect(withAReason("A1", cards)).toBe(2500);
    expect(() => {
      withAReason("Z9", cards);
    }).toThrow(TypeError);
  });

  it("an eslint-disable comment over a `!`: it compiles, and a missing card throws a TypeError", () => {
    expect(errorCodes(rejectedFile("09-con-permiso.ts"), true)).toEqual([]);
    const withPermission = balanceFrom("09-con-permiso.ts");
    expect(withPermission("A1", cards)).toBe(2500);
    expect(() => {
      withPermission("Z9", cards);
    }).toThrow(TypeError);
  });
});
