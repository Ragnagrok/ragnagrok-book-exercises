/// <reference types="node" />
// The code chapters 29 and 30 show in plain ```ts id=…``` and ```sql id=…``` blocks is the code
// of the example files, not a copy. A TypeScript file marks the shown part between
// `// #region id` and `// #endregion`; the SQL lives in exported constants. The tests check that
// the chapter's block has exactly that text.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { extraerBloques } from "../../interactivo/src/bloques.ts";

/** The content of the chapter's only code block whose tag says `id=…`. */
export function blockInBook(chapter: string, id: string): string {
  const text = readFileSync(fileURLToPath(new URL(`../../libro/${chapter}`, import.meta.url)), "utf8");
  const found = extraerBloques(text).filter((b) => b.info.split(/\s+/).includes(`id=${id}`));
  const [block] = found;
  if (block === undefined || found.length > 1) {
    throw new Error(`libro/${chapter}: there must be exactly one block with id=${id}, and there are ${found.length}`);
  }
  return block.contenido;
}

/** The content of the chapter's only ```text salida=…``` block. */
export function outputInBook(chapter: string, id: string): string {
  const text = readFileSync(fileURLToPath(new URL(`../../libro/${chapter}`, import.meta.url)), "utf8");
  const found = extraerBloques(text).filter((b) => b.info.split(/\s+/).includes(`salida=${id}`));
  const [block] = found;
  if (block === undefined || found.length > 1) {
    throw new Error(`libro/${chapter}: there must be exactly one block with salida=${id}, and there are ${found.length}`);
  }
  return block.contenido;
}

/** The lines between `// #region id` and `// #endregion` in `file`, without their common indentation. */
export function regionOf(file: URL, id: string): string {
  const lines = readFileSync(fileURLToPath(file), "utf8").split("\n");
  const start = lines.findIndex((l) => l.trim() === `// #region ${id}`);
  if (start < 0) throw new Error(`${file.pathname}: there is no region ${id}`);
  const end = lines.findIndex((l, i) => i > start && l.trim() === "// #endregion");
  if (end < 0) throw new Error(`${file.pathname}: region ${id} doesn't end`);
  const body = lines.slice(start + 1, end);
  const indent = Math.min(...body.filter((l) => l.trim() !== "").map((l) => l.length - l.trimStart().length));
  return body.map((l) => l.slice(indent)).join("\n");
}

/** Rows as a plain text table, the way the chapters show query results. `null` is shown as NULL. */
export function asTable(rows: readonly Readonly<Record<string, unknown>>[]): string {
  const [first] = rows;
  if (first === undefined) return "(no rows)";
  const columns = Object.keys(first);
  const cell = (v: unknown): string => (v === null ? "NULL" : String(v));
  const widths = columns.map((c) => Math.max(c.length, ...rows.map((r) => cell(r[c]).length)));
  const line = (values: readonly string[]): string =>
    values
      .map((v, i) => v.padEnd(widths[i] ?? 0))
      .join(" | ")
      .trimEnd();
  return [line(columns), widths.map((w) => "-".repeat(w)).join("-+-"), ...rows.map((r) => line(columns.map((c) => cell(r[c]))))].join("\n");
}
