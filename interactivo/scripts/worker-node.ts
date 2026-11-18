/// <reference types="node" />
// El worker que ejecuta, en Node (worker_threads). Es el mismo `atenderEjecutor` que corre en
// el navegador; cambia sólo cómo llegan los mensajes y de dónde salen los jueces: acá se
// importan del disco por su ruta.
//
// Lo usan check.sh (para ejecutar bloques y jueces con tiempo límite) y los tests.

import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parentPort } from "node:worker_threads";
import { borrar, type JuezBorrado } from "../src/ejecutar.ts";
import { atenderEjecutor } from "../src/ejecutor.ts";
import { esPedidoAlEjecutor } from "../src/mensajes.ts";
import type { Judge } from "../../rune/src/index.ts";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Un módulo importado del disco llega como `unknown`; su `judge` se reconoce por la forma.
function esJuez(x: unknown): x is Judge<Record<string, unknown>> {
  return typeof x === "object" && x !== null && "name" in x && "cases" in x && Array.isArray(x.cases);
}

async function jueces(ruta: string): Promise<JuezBorrado | undefined> {
  const modulo: unknown = await import(pathToFileURL(path.join(raiz, "ejercicios", ruta, "judge.ts")).href);
  if (typeof modulo !== "object" || modulo === null || !("judge" in modulo)) return undefined;
  const juez = modulo.judge;
  return esJuez(juez) ? borrar(juez) : undefined;
}

parentPort?.on("message", (datos: unknown) => {
  if (!esPedidoAlEjecutor(datos)) return;
  void atenderEjecutor(datos, jueces).then((r) => parentPort?.postMessage(r));
});
