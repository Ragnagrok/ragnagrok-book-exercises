// Section 1.5: the red square. The program is the chapter's `ts ejecutable id=cuadrado`
// block, and what's compared is the grid the chapter shows below it.
import { expect, test } from "vitest";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "01-que-es-programar.md";

test("the square in section 1.5", () => {
  const r = runFromBook(chapter, "cuadrado");
  expect(r.kind).toBe("ok");
  expect(asShown(r)).toBe(outputInBook(chapter, "cuadrado"));
});
