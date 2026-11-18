// Chapter 11's programs. Each one is a `ts ejecutable id=…` block of the chapter, and what's
// compared is the output the chapter shows below it, in the `text salida=…` block.
import { expect, test } from "vitest";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "11-variables-y-memoria.md";

for (const id of ["asignar", "ancho-de-la-fila", "el-mayor"]) {
  test(`${id} ends fine and shows what the chapter says`, () => {
    const r = runFromBook(chapter, id);
    expect(r.kind).toBe("ok");
    expect(asShown(r)).toBe(outputInBook(chapter, id));
  });
}
