// Chapter 6: the programs are the chapter's `ts ejecutable id=…` blocks, and every grid the
// chapter shows below them must be the one they give when run.
import { describe, expect, it } from "vitest";
import { sameGrid } from "rune";
import { asShown, runFromBook, outputInBook } from "../libro.ts";

const chapter = "06-subtareas.md";

describe("chapter 6", () => {
  for (const id of ["escalera-larga", "escalera", "escalera-plana"]) {
    it(`the output the chapter shows for ${id} is the real one`, () => {
      expect(asShown(runFromBook(chapter, id))).toBe(outputInBook(chapter, id));
    });
  }

  it("the stairs with subtasks are equivalent to the sixteen-command ones (6.2)", () => {
    const long = runFromBook(chapter, "escalera-larga");
    const short = runFromBook(chapter, "escalera");
    expect(long.kind).toBe("ok");
    expect(short.kind).toBe("ok");
    if (long.kind === "ok" && short.kind === "ok") expect(sameGrid(long.grid, short.grid)).toBe(true);
  });

  it("the flat stairs don't fail: they compile and end fine, but they aren't stairs (6.4)", () => {
    const flat = runFromBook(chapter, "escalera-plana");
    const stairs = runFromBook(chapter, "escalera");
    expect(flat.kind).toBe("ok");
    if (flat.kind === "ok" && stairs.kind === "ok") expect(sameGrid(flat.grid, stairs.grid)).toBe(false);
  });
});
