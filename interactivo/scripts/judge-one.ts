/// <reference types="node" />
// Runs one exercise's judge against one implementation, the same way the web does it:
// compiles the file against the exercise's skeleton and runs the judge in a worker.
//
//   pnpm judge:agent ejercicios/cap05-comandos/02-esquina-noreste
//   pnpm exec tsx interactivo/scripts/judge-one.ts <exercise folder> [--which=skeleton|agent|solution]
//
// Prints the judge's report and exits with 0 if every case passed, 1 otherwise.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { reportToText } from "../../rune/src/index.ts";
import { archivosDelLibro } from "../generado/archivos.ts";
import { compilarEjercicio } from "../src/compilar.ts";
import { diagnosticosATexto, ejecutorDeNode, raiz } from "./comun.ts";

const args = process.argv.slice(2);
const folderArg = args.find((a) => !a.startsWith("--"));
const which = (args.find((a) => a.startsWith("--which="))?.slice("--which=".length) ?? "skeleton").replace(/\.ts$/, "");

if (!folderArg || !["skeleton", "agent", "solution"].includes(which)) {
  console.error("usage: judge-one.ts <exercise folder> [--which=skeleton|agent|solution]");
  process.exit(2);
}

const folder = path.resolve(process.cwd(), folderArg);
const route = path.relative(path.join(raiz, "ejercicios"), folder);
const file = path.join(folder, `${which}.ts`);
for (const needed of ["judge.ts", "skeleton.ts", `${which}.ts`]) {
  if (!existsSync(path.join(folder, needed))) {
    console.error(`missing ${path.join(folderArg, needed)}`);
    process.exit(2);
  }
}

const compiled = compilarEjercicio(
  readFileSync(file, "utf8"),
  readFileSync(path.join(folder, "skeleton.ts"), "utf8"),
  archivosDelLibro,
);
if (compiled.diagnosticos.length > 0) {
  console.log(`${which}.ts does not compile against the skeleton:\n`);
  console.log(diagnosticosATexto(compiled.diagnosticos));
  process.exit(1);
}

const runner = ejecutorDeNode();
const answer = await runner.pedir({ tipo: "juzgar", js: compiled.js, ejercicio: route, claves: compiled.claves });
runner.cerrar();

if (answer.tipo === "tiempo-agotado") {
  console.log(`the judge did not finish in ${answer.milisegundos} ms`);
  process.exit(1);
}
if (answer.tipo !== "juzgado" || answer.resultado.tipo === "error") {
  console.log("could not judge this implementation");
  if (answer.tipo === "juzgado" && answer.resultado.tipo === "error") console.log(answer.resultado.mensaje);
  process.exit(1);
}

console.log(`judging ${which}.ts\n`);
console.log(reportToText(answer.resultado.informe));
process.exit(answer.resultado.informe.approved ? 0 : 1);
