// Punto de entrada del worker que compila, en el navegador. Carga TypeScript una sola vez y
// vive toda la visita.
//
//   // compilador.worker.ts, en la web
//   import { iniciarCompilador } from ".../interactivo/src/worker-compilador.ts";
//   import { archivosDelLibro } from ".../interactivo/generado/archivos.ts";
//   iniciarCompilador(archivosDelLibro);

import { ambitoDeWorker } from "./ambito.ts";
import { atenderCompilador } from "./compilador.ts";
import { esPedidoAlCompilador } from "./mensajes.ts";

export function iniciarCompilador(archivos: Readonly<Record<string, string>>): void {
  const ambito = ambitoDeWorker();
  if (ambito === undefined) throw new Error("iniciarCompilador tiene que correr dentro de un worker.");
  ambito.onmessage = (evento) => {
    if (!esPedidoAlCompilador(evento.data)) return;
    ambito.postMessage(atenderCompilador(evento.data, archivos));
  };
}
