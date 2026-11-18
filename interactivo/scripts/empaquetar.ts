/// <reference types="node" />
// Junta en un solo módulo todo lo que el compilador del navegador necesita leer:
//
//   - las bibliotecas de tipos de TypeScript para es2022 (lib.es2022.d.ts y las que referencia);
//   - el código fuente de Rune, para que el código del lector pueda importar "rune".
//
// La salida, interactivo/generado/archivos.ts, no se versiona: la genera check.sh antes de
// compilar, y la vuelve a generar libro/publicar.sh antes de copiar el interactivo a la web.
//
//   pnpm exec tsx interactivo/scripts/empaquetar.ts

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const libs = path.join(raiz, "node_modules/typescript/lib");

const archivos: Record<string, string> = {};

// Las bibliotecas: lib.es2022.d.ts y todo lo que alcanza por `/// <reference lib="..." />`.
const pendientes = ["es2022"];
const vistas = new Set<string>();
while (pendientes.length > 0) {
  const nombre = pendientes.pop();
  if (nombre === undefined || vistas.has(nombre)) continue;
  vistas.add(nombre);
  const texto = readFileSync(path.join(libs, `lib.${nombre}.d.ts`), "utf8");
  archivos[`/lib/lib.${nombre}.d.ts`] = texto;
  for (const m of texto.matchAll(/\/\/\/\s*<reference\s+lib="([^"]+)"\s*\/>/g)) {
    const referida = m[1];
    if (referida !== undefined) pendientes.push(referida.toLowerCase());
  }
}

// Rune, sin los generadores (que dependen de fast-check y el lector no usa).
const fuentes = path.join(raiz, "rune/src");
for (const f of readdirSync(fuentes).sort()) {
  if (!f.endsWith(".ts") || f === "arbitraries.ts") continue;
  archivos[`/rune/src/${f}`] = readFileSync(path.join(fuentes, f), "utf8");
}

const lineas = [
  "// Generado por interactivo/scripts/empaquetar.ts. No editar: se regenera en cada check.sh.",
  "",
  "/** Los archivos que lee el compilador del navegador: bibliotecas de tipos y Rune. */",
  "export const archivosDelLibro: Readonly<Record<string, string>> = {",
  ...Object.entries(archivos).map(([nombre, texto]) => `  ${JSON.stringify(nombre)}: ${JSON.stringify(texto)},`),
  "};",
  "",
];
mkdirSync(path.join(raiz, "interactivo/generado"), { recursive: true });
writeFileSync(path.join(raiz, "interactivo/generado/archivos.ts"), lineas.join("\n"));
const bytes = Object.values(archivos).reduce((total, t) => total + Buffer.byteLength(t), 0);
console.log(`interactivo/generado/archivos.ts: ${Object.keys(archivos).length} archivos, ${Math.round(bytes / 1024)} KB`);
