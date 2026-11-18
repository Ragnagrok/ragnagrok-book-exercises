// Chapter 10's programs. Each one is a `ts ejecutable id=…` block of the chapter, and what's
// compared is the output the chapter shows below it, in the `text salida=…` block.
import { expect, test } from "vitest";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "10-repeticion-condicional-y-recorridos.md";

const cases: readonly (readonly [string, "ok" | "failure" | "hung"])[] = [
  ["al-borde-este", "ok"],
  ["sin-avanzar", "hung"],
  ["esquema-columna", "ok"],
  ["se-olvida-la-ultima", "ok"],
  ["buscar-verde", "ok"],
  ["buscar-sin-verde", "failure"],
  ["buscar-con-requiere", "failure"],
];

for (const [id, kind] of cases) {
  test(`${id} ends in ${kind} and shows what the chapter says`, () => {
    const r = runFromBook(chapter, id);
    expect(r.kind).toBe(kind);
    expect(asShown(r)).toBe(outputInBook(chapter, id));
  });
}
