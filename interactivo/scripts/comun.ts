/// <reference types="node" />
// Lo que comparten los scripts de check.sh: juzgar un ejercicio como lo haría la web
// (compilar contra el esqueleto, ejecutar el juez en un worker con tiempo límite) y escribir
// el resumen con el mismo formato que check.sh.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { reportToText } from "../../rune/src/index.ts";
import { archivosDelLibro } from "../generado/archivos.ts";
import { crearEjecutor, type Ejecutor } from "../src/anfitrion.ts";
import { compilarEjercicio, type Diagnostico } from "../src/compilar.ts";
import { canalNode } from "./canal-node.ts";

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Lleva la cuenta de lo que pasó y lo escribe al final, como check.sh. */
export class Resumen {
  readonly lineas: string[] = [];
  fallas = 0;
  ok(texto: string): void {
    this.lineas.push(`ok      ${texto}`);
  }
  falla(texto: string, detalle?: string): void {
    this.lineas.push(`FALLA   ${texto}`);
    this.fallas++;
    if (detalle !== undefined) process.stderr.write(`--- ${texto} ---\n${detalle}\n`);
  }
  terminar(): never {
    for (const l of this.lineas) console.log(l);
    process.exit(this.fallas === 0 ? 0 : 1);
  }
}

/** Un ejecutor de Node con tiempo límite, compartido por todos los chequeos de un script. */
export function ejecutorDeNode(milisegundos = 4000): Ejecutor {
  return crearEjecutor(canalNode, milisegundos);
}

export function diagnosticosATexto(ds: readonly Diagnostico[], primeraLinea = 0): string {
  return ds
    .map((d) => {
      const donde = d.zona === "codigo" ? `línea ${primeraLinea + d.linea}, columna ${d.columna}` : d.zona === "forma" ? "forma de lo exportado" : "lo que agrega el libro";
      return `  ${donde}: TS${d.codigo} ${d.mensaje.split("\n").join("\n    ")}`;
    })
    .join("\n");
}

export type QueSeJuzga = "solution" | "agent";

/**
 * Juzga solution.ts o agent.ts de un ejercicio. Devuelve si salió como tiene que salir (la
 * solución pasa; el agente compila pero no pasa) y una frase para el resumen.
 */
export async function juzgarEjercicio(
  ejecutor: Ejecutor,
  ruta: string,
  cual: QueSeJuzga,
): Promise<{ readonly bien: boolean; readonly frase: string; readonly detalle?: string }> {
  const dir = path.join(raiz, "ejercicios", ruta);
  const archivo = path.join(dir, `${cual}.ts`);
  for (const necesario of ["judge.ts", "skeleton.ts", "enunciado.md", `${cual}.ts`]) {
    if (!existsSync(path.join(dir, necesario))) return { bien: false, frase: `falta ejercicios/${ruta}/${necesario}` };
  }
  const c = compilarEjercicio(readFileSync(archivo, "utf8"), readFileSync(path.join(dir, "skeleton.ts"), "utf8"), archivosDelLibro);
  const nombre = cual === "solution" ? "la solución" : "la versión del agente";
  if (c.diagnosticos.length > 0) {
    return { bien: false, frase: `${nombre} no compila contra el esqueleto`, detalle: diagnosticosATexto(c.diagnosticos) };
  }
  const r = await ejecutor.pedir({ tipo: "juzgar", js: c.js, ejercicio: ruta, claves: c.claves });
  if (r.tipo === "tiempo-agotado") return { bien: false, frase: `${nombre}: el juez no terminó en ${r.milisegundos} ms` };
  if (r.tipo !== "juzgado") return { bien: false, frase: `${nombre}: respuesta inesperada del ejecutor` };
  if (r.resultado.tipo === "error") return { bien: false, frase: `${nombre}: no se pudo juzgar`, detalle: r.resultado.mensaje };
  const informe = r.resultado.informe;
  if (cual === "solution") {
    return informe.approved
      ? { bien: true, frase: `la solución pasa el juez (${informe.cases.length} casos)` }
      : { bien: false, frase: `la solución no pasa el juez`, detalle: reportToText(informe) };
  }
  if (informe.approved) return { bien: false, frase: "la versión del agente pasa el juez, y tenía que no pasarlo" };
  return { bien: true, frase: `la versión del agente no pasa el juez (falla ${informe.failed} de ${informe.cases.length} casos, como se espera)` };
}
