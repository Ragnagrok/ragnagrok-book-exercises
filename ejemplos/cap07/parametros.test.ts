// Chapter 7: the programs are the chapter's `ts ejecutable id=…` blocks, and every grid the
// chapter shows below them must be the one they give when run.
import { describe, expect, it } from "vitest";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "07-parametros.md";

describe("chapter 7", () => {
  for (const id of ["tres-baldosas", "guarda-de-colores"]) {
    it(`the output the chapter shows for ${id} is the real one`, () => {
      expect(asShown(runFromBook(chapter, id))).toBe(outputInBook(chapter, id));
    });
  }
});
