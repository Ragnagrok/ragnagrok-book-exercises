// Punto de entrada del worker que ejecuta programas y jueces, en el navegador. No carga
// TypeScript: es el worker que se mata cuando un programa pasa el tiempo límite.
//
// La página lo arranca con su propio registro de jueces, porque los jueces son código que la
// web empaqueta (ver docs/interactivo.md):
//
//   // ejecutor.worker.ts, en la web
//   import { iniciarEjecutor } from ".../interactivo/src/worker.ts";
//   import { borrar } from ".../interactivo/src/ejecutar.ts";
//   iniciarEjecutor(async (ruta) => borrar((await import(`.../ejercicios/${ruta}/juez.ts`)).juez));

import { ambitoDeWorker } from "./ambito.ts";
import { atenderEjecutor, type Jueces } from "./ejecutor.ts";
import { esPedidoAlEjecutor } from "./mensajes.ts";

export function iniciarEjecutor(jueces: Jueces): void {
  const ambito = ambitoDeWorker();
  if (ambito === undefined) throw new Error("iniciarEjecutor tiene que correr dentro de un worker.");
  ambito.onmessage = (evento) => {
    if (!esPedidoAlEjecutor(evento.data)) return;
    void atenderEjecutor(evento.data, jueces).then((r) => ambito.postMessage(r));
  };
}
