/// <reference types="node" />
// Un CanalDeWorker (interactivo/src/anfitrion.ts) sobre worker_threads, para Node.
// El worker corre con tsx, que entiende TypeScript y el alias "rune" de tsconfig.json.

import { Worker } from "node:worker_threads";
import type { CanalDeWorker } from "../src/anfitrion.ts";

const archivo = new URL("./worker-node.ts", import.meta.url);

export function canalNode(): CanalDeWorker {
  const w = new Worker(archivo, { execArgv: ["--import", "tsx"] });
  return {
    enviar: (m) => w.postMessage(m),
    alRecibir: (f) => {
      w.on("message", (datos: unknown) => f(datos));
    },
    terminar: () => {
      void w.terminate();
    },
  };
}
