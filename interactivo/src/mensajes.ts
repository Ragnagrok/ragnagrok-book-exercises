// Los mensajes entre la página y los dos workers. Sólo tipos y validaciones: este archivo no
// carga ni TypeScript ni Rune, así la página puede importarlo sin pagar ese peso.
//
//   - El worker que compila (worker-compilador.ts) carga TypeScript, que pesa varios MB, una
//     sola vez, y vive toda la visita.
//   - El worker que ejecuta (worker.ts) es liviano: Rune y los jueces. Es el que la
//     página mata si un programa pasa el tiempo límite, y lo vuelve a crear.

import type { Grid, Marks } from "../../rune/src/index.ts";
import type { Diagnostico, Modo } from "./compilar.ts";
import type { ResultadoEjecucion, ResultadoJuzgar } from "./ejecutar.ts";

export type PedidoAlCompilador =
  | { readonly tipo: "compilar"; readonly id: number; readonly codigo: string; readonly modo: Modo }
  | { readonly tipo: "compilar-ejercicio"; readonly id: number; readonly codigo: string; readonly esqueleto: string };

export interface RespuestaDelCompilador {
  readonly tipo: "compilado";
  readonly id: number;
  readonly js: string;
  readonly diagnosticos: readonly Diagnostico[];
  /** Sólo en `compilar-ejercicio`: los nombres que exporta el esqueleto. */
  readonly claves: readonly string[];
}

export type PedidoAlEjecutor =
  | {
      readonly tipo: "ejecutar";
      readonly id: number;
      readonly js: string;
      readonly grilla: Grid<Marks>;
      readonly pasosMaximos?: number;
      readonly guardarTraza?: boolean;
    }
  | { readonly tipo: "juzgar"; readonly id: number; readonly js: string; readonly ejercicio: string; readonly claves: readonly string[] };

export type RespuestaDelEjecutor =
  | { readonly tipo: "ejecutado"; readonly id: number; readonly resultado: ResultadoEjecucion }
  | { readonly tipo: "juzgado"; readonly id: number; readonly resultado: ResultadoJuzgar };

function esObjeto(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

// Los mensajes salen de nuestros propios workers y de nuestra propia página: alcanza con mirar
// el tipo y los campos que cada lado usa primero.
export function esRespuestaDelEjecutor(x: unknown): x is RespuestaDelEjecutor {
  return esObjeto(x) && (x["tipo"] === "ejecutado" || x["tipo"] === "juzgado") && typeof x["id"] === "number";
}
export function esRespuestaDelCompilador(x: unknown): x is RespuestaDelCompilador {
  return esObjeto(x) && x["tipo"] === "compilado" && typeof x["id"] === "number";
}
export function esPedidoAlEjecutor(x: unknown): x is PedidoAlEjecutor {
  return esObjeto(x) && (x["tipo"] === "ejecutar" || x["tipo"] === "juzgar") && typeof x["id"] === "number" && typeof x["js"] === "string";
}
export function esPedidoAlCompilador(x: unknown): x is PedidoAlCompilador {
  return (
    esObjeto(x) && (x["tipo"] === "compilar" || x["tipo"] === "compilar-ejercicio") && typeof x["id"] === "number" && typeof x["codigo"] === "string"
  );
}
