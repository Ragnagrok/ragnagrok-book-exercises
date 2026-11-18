// Chapter 8: each program is a `ts ejecutable id=…` block of the chapter, and what's compared
// is the output the chapter shows below it, in the `text salida=…` block.
import { expect, test } from "vitest";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "08-repeticion-simple-y-funciones.md";

const cases = [
  { id: "cinco-rojas", kind: "ok", what: "8.2: five reds with a for" },
  { id: "linea-con-lugar", kind: "ok", what: "8.2: put and move four times, with room to spare" },
  { id: "poner-varias", kind: "ok", what: "8.3: two holes and a repetition" },
  { id: "linea-justa", kind: "failure", what: "8.4: the same program, on a grid that just fits, goes too far" },
  { id: "linea-sin-pasarse", kind: "ok", what: "8.4: four marks, three steps" },
  { id: "dos-y-medio", kind: "ok", what: "8.4: 2.5 laps are three" },
  { id: "rojas-al-norte", kind: "ok", what: "8.6: a function with processing that comes back" },
] as const;

for (const testCase of cases) {
  test(testCase.what, () => {
    const r = runFromBook(chapter, testCase.id);
    expect(r.kind).toBe(testCase.kind);
    expect(asShown(r)).toBe(outputInBook(chapter, testCase.id));
  });
}

test("8.1: the five handwritten lines describe the same grid as the for", () => {
  expect(asShown(runFromBook(chapter, "cinco-a-mano"))).toBe(outputInBook(chapter, "cinco-rojas"));
});
