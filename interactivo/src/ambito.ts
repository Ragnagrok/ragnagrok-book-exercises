// El ámbito global de un worker del navegador, sin depender de los tipos del DOM.

export interface AmbitoDeWorker {
  onmessage: ((evento: { readonly data: unknown }) => void) | null;
  postMessage(mensaje: unknown): void;
}

function esAmbitoDeWorker(x: unknown): x is AmbitoDeWorker {
  return typeof x === "object" && x !== null && "postMessage" in x && "onmessage" in x;
}

/** El ámbito global, si este código está corriendo dentro de un worker. */
export function ambitoDeWorker(): AmbitoDeWorker | undefined {
  const g: unknown = globalThis;
  return esAmbitoDeWorker(g) ? g : undefined;
}
