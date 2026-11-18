/// <reference types="node" />
// Runnable examples are read from the chapter itself: the ```ts ejecutable ... id=X``` block is
// the only copy of the program. The tests in ejemplos/capNN/ run it and compare what it gives
// with the output the chapter shows in the ```text salida=X``` block. If someone changes the
// program and not the output (or the other way around), the test fails.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { toText, withCursor, emptyGrid } from "rune";
import { archivosDelLibro } from "../interactivo/generado/archivos.ts";
import { extraerBloques, interpretar, type BloqueCrudo } from "../interactivo/src/bloques.ts";
import { compilar } from "../interactivo/src/compilar.ts";
import { ejecutarPrograma, type ResultadoEjecucion } from "../interactivo/src/ejecutar.ts";

function blocksOf(chapter: string): BloqueCrudo[] {
  const path = fileURLToPath(new URL(`../libro/${chapter}`, import.meta.url));
  return extraerBloques(readFileSync(path, "utf8"));
}

function withParameter(chapter: string, key: string, value: string): BloqueCrudo {
  const found = blocksOf(chapter).filter((b) => b.info.split(/\s+/).includes(`${key}=${value}`));
  const [block] = found;
  if (block === undefined || found.length > 1) {
    throw new Error(`libro/${chapter}: there must be exactly one block with ${key}=${value}, and there are ${found.length}`);
  }
  return block;
}

/** Compiles and runs the chapter's `ts ejecutable` block with `id=…`, on the grid its tag says. */
export function runFromBook(chapter: string, id: string): ResultadoEjecucion {
  const block = withParameter(chapter, "id", id);
  const tag = interpretar(block.info);
  if (tag.tipo !== "ejecutable") throw new Error(`libro/${chapter}:${block.linea}: id=${id} isn't a ts ejecutable block`);
  const compiled = compilar(block.contenido, "programa", archivosDelLibro);
  if (compiled.diagnosticos.length > 0) {
    throw new Error(`libro/${chapter}:${block.linea}: doesn't compile: ${compiled.diagnosticos.map((d) => d.mensaje).join("; ")}`);
  }
  const empty = emptyGrid(tag.ancho, tag.alto);
  return ejecutarPrograma(compiled.js, { grilla: withCursor(empty, tag.cursor) });
}

/** The code of the chapter's block with `id=…`, whatever its kind, exactly as the chapter shows it. */
export function codeInBook(chapter: string, id: string): string {
  return withParameter(chapter, "id", id).contenido;
}

/** What the chapter shows as the output of block `id`: the content of ```text salida=id```. */
export function outputInBook(chapter: string, id: string): string {
  return withParameter(chapter, "salida", id).contenido;
}

/** How a result is shown: the grid as text, or the reason for the failure. */
export function asShown(r: ResultadoEjecucion): string {
  switch (r.kind) {
    case "ok":
      return toText(r.grid);
    case "failure":
      return `failure: ${r.reason}\n${toText(r.grid)}`;
    case "hung":
      return `hung\n${toText(r.grid)}`;
    case "error":
      return `error: ${r.message}`;
  }
}
