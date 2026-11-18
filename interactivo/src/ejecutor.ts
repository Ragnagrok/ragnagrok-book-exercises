// Lo que hace el worker que ejecuta con cada pedido. No sabe nada de workers: se prueba en Node.
// No carga TypeScript.

import { ejecutarPrograma, juzgarJs, type JuezBorrado } from "./ejecutar.ts";
import type { PedidoAlEjecutor, RespuestaDelEjecutor } from "./mensajes.ts";

/** Dónde busca el ejecutor el juez de cada ejercicio, por su ruta (`cap08-repeticion/01-cuadrado-de-color`). */
export type Jueces = (ruta: string) => Promise<JuezBorrado | undefined>;

export async function atenderEjecutor(pedido: PedidoAlEjecutor, jueces: Jueces): Promise<RespuestaDelEjecutor> {
  switch (pedido.tipo) {
    case "ejecutar": {
      const { grilla, pasosMaximos, guardarTraza } = pedido;
      const opciones = {
        grilla,
        ...(pasosMaximos === undefined ? {} : { pasosMaximos }),
        ...(guardarTraza === undefined ? {} : { guardarTraza }),
      };
      return { tipo: "ejecutado", id: pedido.id, resultado: ejecutarPrograma(pedido.js, opciones) };
    }
    case "juzgar": {
      const juez = await jueces(pedido.ejercicio);
      if (juez === undefined) {
        return { tipo: "juzgado", id: pedido.id, resultado: { tipo: "error", mensaje: `There is no judge for ${pedido.ejercicio}.` } };
      }
      return { tipo: "juzgado", id: pedido.id, resultado: juzgarJs(pedido.js, juez, pedido.claves) };
    }
  }
}
