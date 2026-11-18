// Juzgar una respuesta de punta a punta, en un solo hilo: compilar contra el esqueleto y correr
// el juez. Es lo que usan check.sh y los tests. En la web, los dos pasos van en workers
// distintos (compilador.ts y ejecutor.ts), porque el segundo puede no terminar.

import type { Judge } from "../../rune/src/index.ts";
import { compilarEjercicio, type Diagnostico } from "./compilar.ts";
import { borrar, juzgarJs, type ResultadoJuzgar } from "./ejecutar.ts";

export type ResultadoDeJuzgarCodigo = ResultadoJuzgar | { readonly tipo: "no-compila"; readonly diagnosticos: readonly Diagnostico[] };

/** Compila `codigo` contra `esqueleto` (el texto de skeleton.ts) y, si compila, lo juzga. */
export function juzgarCodigo<Implementacion>(
  codigo: string,
  ejercicio: { readonly juez: Judge<Implementacion>; readonly esqueleto: string },
  archivos: Readonly<Record<string, string>>,
): ResultadoDeJuzgarCodigo {
  const { js, diagnosticos, claves } = compilarEjercicio(codigo, ejercicio.esqueleto, archivos);
  if (diagnosticos.length > 0) return { tipo: "no-compila", diagnosticos };
  return juzgarJs(js, borrar(ejercicio.juez), claves);
}
