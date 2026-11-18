// Chapter 9: each program is a `ts ejecutable id=…` block of the chapter, and what's compared
// is the output the chapter shows below it, in the `text salida=…` block.
import { expect, test } from "vitest";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "09-alternativas-y-booleanos.md";

const cases = [
  { id: "avanzar-o-marcar", kind: "ok", what: "9.2: at the edge, marks instead of advancing" },
  { id: "bordes", kind: "ok", what: "9.2: three chained paths" },
  { id: "ternario", kind: "ok", what: "9.3: choosing a value with ? :" },
  { id: "cuatro-vecinas", kind: "ok", what: "9.4: a switch with one case per direction" },
  { id: "linea-silenciosa", kind: "ok", what: "9.5: the if that hides the precondition ends fine, wrongly" },
  { id: "linea-que-avisa", kind: "failure", what: "9.5: the respected precondition fails where the error is" },
] as const;

for (const testCase of cases) {
  test(testCase.what, () => {
    const r = runFromBook(chapter, testCase.id);
    expect(r.kind).toBe(testCase.kind);
    expect(asShown(r)).toBe(outputInBook(chapter, testCase.id));
  });
}
