// Section 3.4: a program that compiles and is wrong anyway. The compiler doesn't know how big
// the grid is; what notices is `run`, when the cursor tries to leave. The program is the
// chapter's `ts ejecutable id=se-cae` block, and the reason is compared with the one it shows.
import { expect, test } from "vitest";
import { runFromBook, outputInBook } from "../libro.ts";

const chapter = "03-el-taller.md";

test("three steps east on a grid 3 wide", () => {
  const r = runFromBook(chapter, "se-cae");
  expect(r.kind).toBe("failure");
  expect(r.kind === "failure" ? r.reason : "").toBe(outputInBook(chapter, "se-cae"));
});
