// El compilador del libro, en memoria: el mismo TypeScript y las mismas opciones que usa el
// repo (tsconfig.json), pero sin disco. Corre igual en Node y en un web worker.
//
// Hace dos cosas separadas:
//   - chequear: arma un programa de TypeScript con el código del lector, las bibliotecas de
//     tipos y Rune, y devuelve los diagnósticos;
//   - traducir: convierte el código del lector a JavaScript (CommonJS), sin mirar tipos, para
//     que lo ejecute el worker que corre programas.

import ts from "typescript";

/** Un error (o advertencia) del compilador, ubicado en el código que escribió el lector. */
export interface Diagnostico {
  /** El número del error, como en `TS2345`. */
  readonly codigo: number;
  /** El mensaje del compilador, en una sola línea por renglón (los mensajes encadenados van con sangría). */
  readonly mensaje: string;
  /** Línea y columna dentro del código del lector, contando desde 1. Sin posición, 0. */
  readonly linea: number;
  readonly columna: number;
  /**
   * Dónde está el problema: en el código del lector, en lo que el libro le agrega alrededor
   * (por ejemplo, `export { program }` cuando falta `program`), o en la forma de lo que
   * exporta (cuando no coincide con lo que pide el ejercicio).
   */
  readonly zona: "codigo" | "agregado" | "forma";
}

/** Cómo se compila un bloque. */
export type Modo =
  /** Un bloque `ts ejecutable`: define `program(c: Cursor)`. Se le agregan los imports de Rune si no tiene. */
  | "programa"
  /** Un bloque con imports propios o un módulo completo. Si no tiene imports, también se le agregan. */
  | "modulo";

export interface Compilado {
  /** El JavaScript para ejecutar (CommonJS). Existe aunque haya errores de tipos. */
  readonly js: string;
  readonly diagnosticos: readonly Diagnostico[];
}

/** Las opciones del libro: las de tsconfig.json, en memoria. */
const opciones: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  lib: ["lib.es2022.d.ts"],
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  noFallthroughCasesInSwitch: true,
  noImplicitReturns: true,
  noEmit: true,
  allowImportingTsExtensions: true,
  skipLibCheck: true,
  types: [],
  baseUrl: "/",
  paths: { rune: ["rune/src/index.ts"] },
};

/** Lo que se le agrega a un bloque sin imports: todo lo de Rune que se usa en los primeros capítulos. Una sola línea. */
const PRELUDIO =
  'import { colors, directions, opposite, neighbor, samePosition, requires, emptyGrid, run, toText } from "rune"; ' +
  'import type { Cursor, Color, Direction, Position, Grid, Marks, Result } from "rune";';

const tieneImports = (codigo: string): boolean => /^\s*import\s/m.test(codigo);
const exportaPrograma = (codigo: string): boolean => /\bexport\s+(?:function|const|let)\s+program\b/.test(codigo);

/** El texto que de verdad se compila, y cuántas líneas se agregaron arriba. */
function envolver(codigo: string, modo: Modo): { fuente: string; lineasAgregadas: number; lineasDelLector: number } {
  const arriba = tieneImports(codigo) ? "" : `${PRELUDIO}\n`;
  const abajo = modo === "programa" && !exportaPrograma(codigo) ? "\nexport { program };\n" : "";
  return { fuente: arriba + codigo + abajo, lineasAgregadas: arriba === "" ? 0 : 1, lineasDelLector: codigo.split("\n").length };
}

// Las bibliotecas no cambian entre compilaciones: se leen y se analizan una sola vez.
const analizados = new Map<string, ts.SourceFile>();

function crearAnfitrion(todos: Readonly<Record<string, string>>): ts.CompilerHost {
  const existe = (f: string): boolean => Object.hasOwn(todos, f);
  return {
    fileExists: existe,
    readFile: (f) => (existe(f) ? todos[f] : undefined),
    getSourceFile: (f, version) => {
      const texto = existe(f) ? todos[f] : undefined;
      if (texto === undefined) return undefined;
      const fijo = f.startsWith("/lib/") || f.startsWith("/rune/");
      const guardado = fijo ? analizados.get(f) : undefined;
      if (guardado !== undefined && guardado.text === texto) return guardado;
      const sf = ts.createSourceFile(f, texto, version, true);
      if (fijo) analizados.set(f, sf);
      return sf;
    },
    getDefaultLibFileName: () => "/lib/lib.es2022.d.ts",
    getDefaultLibLocation: () => "/lib",
    writeFile: () => undefined,
    getCurrentDirectory: () => "/",
    getCanonicalFileName: (f) => f,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    directoryExists: (d) => {
      const prefijo = d.endsWith("/") ? d : `${d}/`;
      return Object.keys(todos).some((k) => k.startsWith(prefijo));
    },
    getDirectories: () => [],
  };
}

function aDiagnostico(d: ts.Diagnostic, lineasAgregadas: number, lineasDelLector: number, zonaDelArchivo: "codigo" | "forma"): Diagnostico {
  const mensaje = ts.flattenDiagnosticMessageText(d.messageText, "\n");
  if (d.file === undefined || d.start === undefined) {
    return { codigo: d.code, mensaje, linea: 0, columna: 0, zona: zonaDelArchivo };
  }
  const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
  if (zonaDelArchivo === "forma") return { codigo: d.code, mensaje, linea: 0, columna: 0, zona: "forma" };
  const linea = line + 1 - lineasAgregadas;
  const fuera = linea < 1 || linea > lineasDelLector;
  return { codigo: d.code, mensaje, linea: fuera ? 0 : linea, columna: fuera ? 0 : character + 1, zona: fuera ? "agregado" : "codigo" };
}

/** Traduce a JavaScript (CommonJS) sin chequear tipos. Rápido: no arma un programa. */
export function traducir(fuente: string): string {
  return ts.transpileModule(fuente, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, verbatimModuleSyntax: false },
    reportDiagnostics: false,
  }).outputText;
}

/**
 * Compila un bloque del libro: diagnósticos del TypeScript del libro y el JavaScript para
 * ejecutarlo. `archivos` son las bibliotecas y Rune (interactivo/generado/archivos.ts).
 */
export function compilar(codigo: string, modo: Modo, archivos: Readonly<Record<string, string>>): Compilado {
  const { fuente, lineasAgregadas, lineasDelLector } = envolver(codigo, modo);
  const nombre = "/lector/bloque.ts";
  const todos = { ...archivos, [nombre]: fuente };
  const programa = ts.createProgram([nombre], opciones, crearAnfitrion(todos));
  const sf = programa.getSourceFile(nombre);
  const crudos = [
    ...programa.getOptionsDiagnostics(),
    ...programa.getGlobalDiagnostics(),
    ...(sf === undefined ? [] : [...programa.getSyntacticDiagnostics(sf), ...programa.getSemanticDiagnostics(sf)]),
  ];
  return {
    js: traducir(fuente),
    diagnosticos: crudos.map((d) => aDiagnostico(d, lineasAgregadas, lineasDelLector, "codigo")),
  };
}

export interface CompiladoDeEjercicio extends Compilado {
  /** Los nombres que exporta el esqueleto: lo que el juez va a usar. */
  readonly claves: readonly string[];
}

/**
 * Compila la respuesta del lector a un ejercicio y comprueba que exporte lo mismo que el
 * esqueleto, con los mismos tipos. Ese chequeo es el que permite después pasarle al juez lo
 * que exportó el código del lector.
 */
export function compilarEjercicio(codigo: string, esqueleto: string, archivos: Readonly<Record<string, string>>): CompiladoDeEjercicio {
  const { fuente, lineasAgregadas, lineasDelLector } = envolver(codigo, "modulo");
  const lector = "/ejercicio/lector.ts";
  const forma = "/ejercicio/forma.ts";
  const esq = "/ejercicio/esqueleto.ts";
  const todos = {
    ...archivos,
    [lector]: fuente,
    [esq]: esqueleto,
    [forma]: [
      'import * as lector from "./lector.ts";',
      'import type * as Esqueleto from "./esqueleto.ts";',
      "export const forma: typeof Esqueleto = lector;",
      "",
    ].join("\n"),
  };
  const programa = ts.createProgram([lector, forma], opciones, crearAnfitrion(todos));
  const diagnosticos: Diagnostico[] = [];
  for (const d of [...programa.getOptionsDiagnostics(), ...programa.getGlobalDiagnostics()]) {
    diagnosticos.push(aDiagnostico(d, lineasAgregadas, lineasDelLector, "codigo"));
  }
  const sfLector = programa.getSourceFile(lector);
  if (sfLector !== undefined) {
    for (const d of [...programa.getSyntacticDiagnostics(sfLector), ...programa.getSemanticDiagnostics(sfLector)]) {
      diagnosticos.push(aDiagnostico(d, lineasAgregadas, lineasDelLector, "codigo"));
    }
  }
  const sfForma = programa.getSourceFile(forma);
  if (sfForma !== undefined) {
    for (const d of programa.getSemanticDiagnostics(sfForma)) {
      diagnosticos.push(aDiagnostico(d, lineasAgregadas, lineasDelLector, "forma"));
    }
  }
  const claves: string[] = [];
  const sfEsq = programa.getSourceFile(esq);
  const simbolo = sfEsq === undefined ? undefined : programa.getTypeChecker().getSymbolAtLocation(sfEsq);
  if (simbolo !== undefined) {
    for (const s of programa.getTypeChecker().getExportsOfModule(simbolo)) {
      // Sólo los valores: los tipos exportados no existen cuando el programa corre.
      if ((s.flags & ts.SymbolFlags.Value) !== 0 || (s.flags & ts.SymbolFlags.Alias) !== 0) claves.push(s.name);
    }
  }
  return { js: traducir(fuente), diagnosticos, claves };
}
