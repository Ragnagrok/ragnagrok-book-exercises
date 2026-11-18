import { Failure, emptyGrid, fromText, run, sameGrid, toText, type Color, type Cursor, type Direction, type Grid, type Marks, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge judges your examples. It checks that they say the truth (the book's `frame`
// leaves exactly the grid they expect) and then runs them against what four agents answered
// when they got the request. Each answer is wrong in a different way; your examples have to
// reject all four.

type Frame = (c: Cursor, color: Color) => void;
type Example = Skeleton.Example;

function onBorder(c: Cursor): boolean {
  return !c.canMove("north") || !c.canMove("south") || !c.canMove("east") || !c.canMove("west");
}

/** Visits every cell, row by row from the south, and does `f` on each one. It ends on the north-east corner. */
function eachCell(c: Cursor, f: () => void): void {
  for (;;) {
    c.goToEdge("west");
    f();
    while (c.canMove("east")) {
      c.move("east");
      f();
    }
    if (!c.canMove("north")) return;
    c.move("north");
  }
}

/** The book's version. */
const right: Frame = (c, color) => {
  eachCell(c, () => {
    if (onBorder(c)) c.put(color);
  });
  c.goToEdge("south");
  c.goToEdge("west");
};

const around: readonly Direction[] = ["east", "north", "west", "south"];

const answers: readonly { readonly what: string; readonly f: Frame }[] = [
  {
    what: "walks around the edge putting a mark before each step",
    f: (c, color) => {
      for (const d of around) {
        while (c.canMove(d)) {
          c.put(color);
          c.move(d);
        }
      }
    },
  },
  {
    what: "walks around the edge, and doesn't put a mark where there already is one",
    f: (c, color) => {
      for (const d of around) {
        while (c.canMove(d)) {
          if (!c.hasMarks(color)) c.put(color);
          c.move(d);
        }
      }
    },
  },
  {
    what: "walks around the edge, with a special case for the 1 by 1 grid",
    f: (c, color) => {
      if (!c.canMove("east") && !c.canMove("north")) {
        c.put(color);
        return;
      }
      for (const d of around) {
        while (c.canMove(d)) {
          c.put(color);
          c.move(d);
        }
      }
    },
  },
  {
    what: "visits every cell and marks them all",
    f: (c, color) => {
      eachCell(c, () => c.put(color));
      c.goToEdge("south");
      c.goToEdge("west");
    },
  },
  {
    what: "marks the right cells but doesn't go back to the corner",
    f: (c, color) => {
      eachCell(c, () => {
        if (onBorder(c)) c.put(color);
      });
    },
  },
];

function expectedOf(e: Example): Grid<Marks> | string {
  if (!Number.isInteger(e.width) || !Number.isInteger(e.height) || e.width < 1 || e.height < 1 || e.width > 8 || e.height > 8) {
    return `the size has to be whole, from 1 to 8, not ${e.width} by ${e.height}`;
  }
  try {
    return fromText(e.expected);
  } catch (err) {
    if (err instanceof Failure) return err.reason;
    throw err;
  }
}

/** Whether `f`, from an empty grid of the example's size, leaves exactly the expected grid. */
function agrees(f: Frame, e: Example, expected: Grid<Marks>): boolean {
  const r = run((c) => f(c, "red"), emptyGrid(e.width, e.height));
  return r.kind === "ok" && sameGrid(r.grid, expected);
}

export const judge: Judge<typeof Skeleton> = {
  name: "The frame",
  cases: [
    {
      name: "every example is well written and says the truth",
      check: ({ examples }) => {
        examples.forEach((e, i) => {
          const expected = expectedOf(e);
          if (typeof expected === "string") throw new Error(`Example ${i + 1} can't be read: ${expected}.`);
          if (!agrees(right, e, expected)) {
            const r = run((c) => right(c, "red"), emptyGrid(e.width, e.height));
            throw new Error(`Example ${i + 1} (${e.width} by ${e.height}) doesn't say what the request asks for. The right grid is:\n\n${toText(r.grid)}`);
          }
        });
      },
    },
    ...answers.map((a) => ({
      name: `your examples reject the answer that ${a.what}`,
      check: ({ examples }: typeof Skeleton) => {
        const rejected = examples.some((e) => {
          const expected = expectedOf(e);
          // A wrong example rejects nothing: only the ones that say the truth count.
          return typeof expected !== "string" && agrees(right, e, expected) && !agrees(a.f, e, expected);
        });
        if (!rejected) throw new Error(`The answer that ${a.what} does exactly what every one of your examples says.`);
      },
    })),
  ],
};
