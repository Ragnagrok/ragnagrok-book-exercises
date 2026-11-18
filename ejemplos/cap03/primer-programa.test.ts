// Section 3.3: the first program. The drawing in the chapter is the snapshot below: vitest
// wrote it the first time it ran, and it has compared against it ever since.
import { expect, test } from "vitest";
import { toText, run, emptyGrid } from "rune";
import { asShown, runFromBook } from "../libro.ts";

test("my first program", () => {
  const result = run((c) => {
    c.put("red");
    c.move("east");
    c.put("green");
    c.put("green");
  }, emptyGrid(3, 2));

  expect(result.kind).toBe("ok");
  expect(toText(result.grid)).toMatchInlineSnapshot(`
    "  +------+------+------+
    1 |      |      |      |
    0 | R1   | @ G2 |      |
      +------+------+------+
        0      1      2"
  `);
});

// The web version of the same program (the `ts ejecutable id=primer-programa` block in section
// 3.3) must leave exactly the same grid as the version with `run`.
test("the web version describes the same grid", () => {
  const withRun = run((c) => {
    c.put("red");
    c.move("east");
    c.put("green");
    c.put("green");
  }, emptyGrid(3, 2));
  const r = runFromBook("03-el-taller.md", "primer-programa");
  expect(r.kind).toBe("ok");
  expect(asShown(r)).toBe(toText(withRun.grid));
});
