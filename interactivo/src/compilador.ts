// Lo que hace el worker que compila con cada pedido. No sabe nada de workers: se prueba en Node.

import { compilar, compilarEjercicio } from "./compilar.ts";
import type { PedidoAlCompilador, RespuestaDelCompilador } from "./mensajes.ts";

export function atenderCompilador(pedido: PedidoAlCompilador, archivos: Readonly<Record<string, string>>): RespuestaDelCompilador {
  switch (pedido.tipo) {
    case "compilar": {
      const { js, diagnosticos } = compilar(pedido.codigo, pedido.modo, archivos);
      return { tipo: "compilado", id: pedido.id, js, diagnosticos, claves: [] };
    }
    case "compilar-ejercicio": {
      const { js, diagnosticos, claves } = compilarEjercicio(pedido.codigo, pedido.esqueleto, archivos);
      return { tipo: "compilado", id: pedido.id, js, diagnosticos, claves };
    }
  }
}
