// Los bloques etiquetados del libro (ver docs/interactivo.md): encontrarlos en un capítulo e
// interpretar su etiqueta. Lo usan check.sh, para chequearlos, y la web, para elegir qué
// componente dibuja cada uno.

/** Un bloque de código tal como está en el Markdown. */
export interface BloqueCrudo {
  /** La línea de la apertura (```), contando desde 1. */
  readonly linea: number;
  /** Lo que sigue a las comillas de apertura: `ts ejecutable grilla=5x5`. */
  readonly info: string;
  readonly contenido: string;
}

/** Encuentra los bloques de código cercados de un texto Markdown, incluidos los que están dentro de otros más largos. */
export function extraerBloques(markdown: string): BloqueCrudo[] {
  const lineas = markdown.split("\n");
  const bloques: BloqueCrudo[] = [];
  let abierto: { linea: number; info: string; cerca: string; desde: number } | undefined;
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i] ?? "";
    if (abierto === undefined) {
      const m = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(l);
      if (m !== null && m[1] !== undefined) abierto = { linea: i + 1, info: (m[2] ?? "").trim(), cerca: m[1], desde: i + 1 };
    } else {
      const cierre = new RegExp(`^ {0,3}${abierto.cerca[0] === "`" ? "`" : "~"}{${abierto.cerca.length},}\\s*$`);
      if (cierre.test(l)) {
        bloques.push({ linea: abierto.linea, info: abierto.info, contenido: lineas.slice(abierto.desde, i).join("\n") });
        abierto = undefined;
      }
    }
  }
  return bloques;
}

/** Lo que dice la etiqueta de un bloque. */
export type Etiqueta =
  | {
      readonly tipo: "ejecutable";
      readonly ancho: number;
      readonly alto: number;
      readonly cursor: { readonly x: number; readonly y: number };
      /** Cómo tiene que terminar el programa (un `kind` de Rune). Por defecto, bien. */
      readonly espera: "ok" | "failure" | "hung";
    }
  | { readonly tipo: "rechazado"; readonly espera: readonly number[] }
  | { readonly tipo: "ejercicio"; readonly ruta: string }
  | { readonly tipo: "agente"; readonly ruta: string }
  | { readonly tipo: "prediccion" }
  /** Un bloque común: código resaltado, sin nada interactivo. */
  | { readonly tipo: "comun"; readonly lenguaje: string }
  /** Una etiqueta del libro mal escrita. */
  | { readonly tipo: "invalido"; readonly motivo: string };

function parametros(palabras: readonly string[]): Map<string, string> {
  const p = new Map<string, string>();
  for (const w of palabras) {
    const i = w.indexOf("=");
    if (i > 0) p.set(w.slice(0, i), w.slice(i + 1));
  }
  return p;
}

/** Interpreta la etiqueta de un bloque. */
export function interpretar(info: string): Etiqueta {
  const palabras = info.split(/\s+/).filter((w) => w !== "");
  const [lenguaje = "", tipo] = palabras;
  const p = parametros(palabras.slice(1));

  if (lenguaje === "ejercicio" || lenguaje === "agente") {
    const ruta = p.get("ruta");
    if (ruta === undefined || ruta === "") return { tipo: "invalido", motivo: `\`${lenguaje}\` necesita ruta=capNN-.../NN-...` };
    return { tipo: lenguaje, ruta };
  }
  if (lenguaje === "prediccion") return { tipo: "prediccion" };
  if (lenguaje !== "ts" && lenguaje !== "typescript") return { tipo: "comun", lenguaje };

  if (tipo === "ejecutable") {
    const grilla = p.get("grid") ?? p.get("grilla") ?? "5x5";
    const t = /^(\d+)x(\d+)$/.exec(grilla);
    if (t === null) return { tipo: "invalido", motivo: `grid=${grilla} no tiene la forma ANCHOxALTO` };
    const cursor = p.get("cursor") ?? "0,0";
    const c = /^(\d+),(\d+)$/.exec(cursor);
    if (c === null) return { tipo: "invalido", motivo: `cursor=${cursor} no tiene la forma x,y` };
    const escrita = p.get("expect") ?? p.get("espera") ?? "ok";
    const espera = escrita === "falla" ? "failure" : escrita === "colgado" ? "hung" : escrita;
    if (espera !== "ok" && espera !== "failure" && espera !== "hung") {
      return { tipo: "invalido", motivo: `expect=${escrita}: en un bloque ejecutable puede ser ok, failure o hung` };
    }
    return { tipo: "ejecutable", ancho: Number(t[1]), alto: Number(t[2]), cursor: { x: Number(c[1]), y: Number(c[2]) }, espera };
  }
  if (tipo === "rechazado") {
    const espera = (p.get("expect") ?? p.get("espera") ?? "").split(",").filter((s) => s !== "");
    const codigos = espera.map((s) => /^TS(\d+)$/.exec(s));
    if (codigos.length === 0 || codigos.some((m) => m === null)) {
      return { tipo: "invalido", motivo: "`ts rechazado` necesita expect=TS2345 (o varios separados por comas)" };
    }
    return { tipo: "rechazado", espera: codigos.map((m) => Number(m?.[1])) };
  }
  return { tipo: "comun", lenguaje };
}
