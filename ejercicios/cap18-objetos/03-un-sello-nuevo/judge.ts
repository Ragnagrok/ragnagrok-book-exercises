// The book's judge for this exercise. Don't open it until you've written your own cases on
// paper (see enunciado.md). Most of its cases are one law, checked on every kind of stamp.
import { emptyGrid, expectEqual, positions, at, run, toText, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type Stamp = Skeleton.Stamp;

/** Presses `s` on an empty grid of `size` by `size`, from the south-west corner. */
function pressed(s: Stamp, size: number): { readonly total: number; readonly text: string } {
  const r = run((c) => s.press(c), emptyGrid(size, size));
  if (r.kind !== "ok") throw new Error(`press was expected to end fine, but it ended in ${r.kind}.`);
  expectEqual("where the cursor ends", r.grid.cursor, { x: 0, y: 0 });
  let total = 0;
  for (const p of positions(r.grid)) {
    const m = at(r.grid, p);
    total = total + m.red + m.blue + m.green + m.black;
  }
  return { total: total, text: toText(r.grid) };
}

/** The law: `press` puts exactly `marks()` marks, and the cursor comes back. */
function law(s: Stamp, size: number, what: string): void {
  const { total, text } = pressed(s, size);
  if (total !== s.marks()) {
    throw new Error(`${what}: marks() says ${s.marks()}, but press put ${total}.\n\n${text}`);
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "A new stamp",
  cases: [
    {
      name: "the law holds for a dot, a bar and a frame",
      check: (m) => {
        law(new m.Dot("red"), 3, "a dot");
        law(new m.Bar("blue", 3), 3, "a bar of 3");
        law(new m.Frame("green", 3, 2), 3, "a frame of 3 by 2");
      },
    },
    {
      name: "the law holds for a cross of arm 1",
      check: (m) => law(new m.Cross("red", 1), 3, "a cross of arm 1"),
    },
    {
      name: "the law holds for a cross of arm 2",
      check: (m) => law(new m.Cross("black", 2), 5, "a cross of arm 2"),
    },
    {
      name: "a cross of arm 1 is a plus sign, one mark per cell",
      check: (m) => {
        const expected = toText(
          run((c) => {
            c.move("east");
            c.put("red");
            c.move("north");
            c.put("red");
            c.move("north");
            c.put("red");
            c.move("south");
            c.move("east");
            c.put("red");
            c.move("west");
            c.move("west");
            c.put("red");
            c.move("south");
          }, emptyGrid(3, 3)).grid,
        );
        expectEqual("the cross", pressed(new m.Cross("red", 1), 3).text, expected);
      },
    },
    {
      name: "a cross doesn't fit in a grid smaller than its square",
      check: (m) => {
        const r = run((c) => new m.Cross("red", 2).press(c), emptyGrid(4, 4));
        expectEqual("how pressing ends", r.kind, "failure");
      },
    },
  ],
};
