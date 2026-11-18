// Ejecutar el JavaScript que produjo `compilar`. No depende de TypeScript: es lo único que
// necesita el worker que corre programas, que es el que se mata si un programa no termina.
//
// Este archivo es la frontera entre el código del lector (que llega como texto) y el código
// del libro (que tiene tipos). Lo que exporta el código del lector llega como `unknown`, y acá
// se le da su tipo. Es seguro porque ese código ya pasó por el compilador: `compilar` exige que
// defina `programa(c: Cursor)`, y `compilarEjercicio` exige que exporte lo mismo que el
// esqueleto, con los mismos tipos.

import * as rune from "../../rune/src/index.ts";
import type { Cursor, Grid, Report, Judge, Marks, Result } from "../../rune/src/index.ts";

/** Lo que puede pasar al ejecutar: lo que dice Rune, o un error del JavaScript. */
export type ResultadoEjecucion =
  | Result
  /** El programa tiró algo que no es una falla de Rune (por ejemplo, un `TypeError`), o no se pudo cargar. */
  | { readonly kind: "error"; readonly message: string };

function mensajeDe(e: unknown): string {
  return e instanceof Error ? `${e.name}: ${e.message}` : String(e);
}

function esObjeto(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

/** Lo que el código del lector puede importar mientras corre. */
function requerir(nombre: string): unknown {
  if (nombre === "rune") return rune;
  throw new Error(`In the browser you can only import "rune", not "${nombre}".`);
}

/** Carga un módulo CommonJS y devuelve lo que exporta. */
export function evaluarModulo(js: string): Record<string, unknown> {
  const exportado: Record<string, unknown> = {};
  const modulo = { exports: exportado };
  const f: unknown = new Function("exports", "require", "module", js);
  if (typeof f !== "function") throw new Error("The code could not be loaded.");
  Reflect.apply(f, undefined, [exportado, requerir, modulo]);
  const resultado: unknown = modulo.exports;
  if (!esObjeto(resultado)) throw new Error("The code didn't export a module.");
  return resultado;
}

// Ver la nota de arriba: `compilar` ya comprobó que `program` es `(c: Cursor) => void`.
function esPrograma(x: unknown): x is (c: Cursor) => void {
  return typeof x === "function";
}

export interface OpcionesDeEjecucion {
  readonly grilla: Grid<Marks>;
  readonly pasosMaximos?: number;
  readonly guardarTraza?: boolean;
}

/** Carga el JavaScript de un bloque `ts ejecutable` y corre su `program` sobre la grilla. */
export function ejecutarPrograma(js: string, opciones: OpcionesDeEjecucion): ResultadoEjecucion {
  let exportado: Record<string, unknown>;
  try {
    exportado = evaluarModulo(js);
  } catch (e) {
    return { kind: "error", message: mensajeDe(e) };
  }
  const program = exportado["program"];
  if (!esPrograma(program)) return { kind: "error", message: "The block doesn't define `program`." };
  const { grilla, pasosMaximos, guardarTraza } = opciones;
  try {
    return rune.run(program, grilla, {
      ...(pasosMaximos === undefined ? {} : { maxSteps: pasosMaximos }),
      ...(guardarTraza === undefined ? {} : { trace: guardarTraza }),
    });
  } catch (e) {
    return { kind: "error", message: mensajeDe(e) };
  }
}

/**
 * Un juez al que se le borró el tipo de la implementación: recibe lo que sea que exporte un
 * módulo. Es lo que se guarda en un registro de jueces, donde cada uno espera algo distinto.
 */
export type JuezBorrado = Judge<Record<string, unknown>>;

// Ver la nota de arriba: `compilarEjercicio` ya comprobó que lo exportado tiene la forma del esqueleto.
function tieneLaForma<Implementacion>(x: Record<string, unknown>): x is Record<string, unknown> & Implementacion {
  return esObjeto(x);
}

/** Borra el tipo de la implementación de un juez, para guardarlo junto con otros. */
export function borrar<Implementacion>(juez: Judge<Implementacion>): JuezBorrado {
  return {
    name: juez.name,
    cases: juez.cases.map((caso) => ({
      name: caso.name,
      check: (m: Record<string, unknown>) => {
        if (tieneLaForma<Implementacion>(m)) caso.check(m);
      },
    })),
  };
}

/** Lo que pasó al juzgar: el informe del juez, o por qué no se pudo juzgar. */
export type ResultadoJuzgar =
  | { readonly tipo: "juzgado"; readonly informe: Report }
  | { readonly tipo: "error"; readonly mensaje: string };

/**
 * Carga el JavaScript de la respuesta a un ejercicio y la juzga. `claves` son los nombres que
 * exporta el esqueleto (los devuelve `compilarEjercicio`): si falta alguno, no se juzga.
 */
export function juzgarJs(js: string, juez: JuezBorrado, claves: readonly string[]): ResultadoJuzgar {
  let exportado: Record<string, unknown>;
  try {
    exportado = evaluarModulo(js);
  } catch (e) {
    return { tipo: "error", mensaje: mensajeDe(e) };
  }
  const faltan = claves.filter((k) => !Object.hasOwn(exportado, k));
  if (faltan.length > 0) return { tipo: "error", mensaje: `Missing exports: ${faltan.join(", ")}.` };
  return { tipo: "juzgado", informe: rune.judge(juez, exportado) };
}
