/// <reference types="node" />
// The code chapters 21 and 22 show in plain ```ts id=…``` blocks is the code of these
// example files, not a copy: each file marks the shown part between `// #region id` and
// `// #endregion`, and a test checks that the chapter's block has exactly that text.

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

/** The lines between `// #region id` and `// #endregion` in a file next to this one, without their common indentation. */
export function regionOf(file: string, id: string): string {
  const lines = readFileSync(fileURLToPath(new URL(file, import.meta.url)), "utf8").split("\n");
  const start = lines.findIndex((l) => l.trim() === `// #region ${id}`);
  if (start < 0) throw new Error(`${file}: there is no region ${id}`);
  const end = lines.findIndex((l, i) => i > start && l.trim() === "// #endregion");
  if (end < 0) throw new Error(`${file}: region ${id} doesn't end`);
  const body = lines.slice(start + 1, end);
  const indent = Math.min(...body.filter((l) => l.trim() !== "").map((l) => l.length - l.trimStart().length));
  return body.map((l) => l.slice(indent)).join("\n");
}
