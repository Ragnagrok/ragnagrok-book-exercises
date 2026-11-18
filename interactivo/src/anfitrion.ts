// Del lado de la página: hablar con los dos workers sin pensar en mensajes.
//
// El ejecutor tiene tiempo límite. Si un programa no contesta a tiempo (un `while (true) {}`
// que no le habla al cursor, y que por eso Rune no puede cortar), el worker se mata
// y el próximo pedido crea uno nuevo. El compilador no se mata nunca: cargarlo es caro.
//
// Los workers se crean con una función que pasa la página, así este archivo no depende de la
// API del navegador y se prueba en Node con worker_threads (ver interactivo/scripts/worker-node.ts).

import {
  esRespuestaDelCompilador,
  esRespuestaDelEjecutor,
  type PedidoAlCompilador,
  type PedidoAlEjecutor,
  type RespuestaDelCompilador,
  type RespuestaDelEjecutor,
} from "./mensajes.ts";

/** Lo mínimo que se necesita de un worker. En el navegador son tres líneas sobre `Worker`. */
export interface CanalDeWorker {
  enviar(mensaje: unknown): void;
  alRecibir(f: (datos: unknown) => void): void;
  terminar(): void;
}

type SinId<T> = T extends unknown ? Omit<T, "id"> : never;

/** Lo que devuelve el ejecutor cuando el programa no contestó a tiempo. */
export interface TiempoAgotado {
  readonly tipo: "tiempo-agotado";
  readonly milisegundos: number;
}

export interface Ejecutor {
  pedir(pedido: SinId<PedidoAlEjecutor>): Promise<RespuestaDelEjecutor | TiempoAgotado>;
  cerrar(): void;
}

/** Un ejecutor con tiempo límite. Atiende un pedido por vez, en orden. */
export function crearEjecutor(crear: () => CanalDeWorker, milisegundos = 3000): Ejecutor {
  let canal: CanalDeWorker | undefined;
  let esperando: ((r: RespuestaDelEjecutor) => void) | undefined;
  let proximoId = 1;
  let cola: Promise<unknown> = Promise.resolve();

  function canalVivo(): CanalDeWorker {
    if (canal === undefined) {
      const nuevo = crear();
      nuevo.alRecibir((datos) => {
        if (esRespuestaDelEjecutor(datos) && esperando !== undefined) esperando(datos);
      });
      canal = nuevo;
    }
    return canal;
  }

  function uno(pedido: SinId<PedidoAlEjecutor>): Promise<RespuestaDelEjecutor | TiempoAgotado> {
    const id = proximoId++;
    const conId: PedidoAlEjecutor = { ...pedido, id };
    return new Promise((resolver) => {
      const reloj = setTimeout(() => {
        esperando = undefined;
        canal?.terminar();
        canal = undefined;
        resolver({ tipo: "tiempo-agotado", milisegundos });
      }, milisegundos);
      esperando = (r) => {
        if (r.id !== id) return;
        clearTimeout(reloj);
        esperando = undefined;
        resolver(r);
      };
      canalVivo().enviar(conId);
    });
  }

  return {
    pedir(pedido) {
      const siguiente = cola.then(() => uno(pedido));
      cola = siguiente;
      return siguiente;
    },
    cerrar() {
      canal?.terminar();
      canal = undefined;
    },
  };
}

export interface Compilador {
  pedir(pedido: SinId<PedidoAlCompilador>): Promise<RespuestaDelCompilador>;
  cerrar(): void;
}

/** El compilador: sin tiempo límite, puede atender varios pedidos a la vez. */
export function crearCompilador(crear: () => CanalDeWorker): Compilador {
  let canal: CanalDeWorker | undefined;
  const esperando = new Map<number, (r: RespuestaDelCompilador) => void>();
  let proximoId = 1;

  function canalVivo(): CanalDeWorker {
    if (canal === undefined) {
      const nuevo = crear();
      nuevo.alRecibir((datos) => {
        if (!esRespuestaDelCompilador(datos)) return;
        esperando.get(datos.id)?.(datos);
        esperando.delete(datos.id);
      });
      canal = nuevo;
    }
    return canal;
  }

  return {
    pedir(pedido) {
      const id = proximoId++;
      const conId: PedidoAlCompilador = { ...pedido, id };
      return new Promise((resolver) => {
        esperando.set(id, resolver);
        canalVivo().enviar(conId);
      });
    },
    cerrar() {
      canal?.terminar();
      canal = undefined;
      esperando.clear();
    },
  };
}
