import { Failure, fromText, type Direction, type Grid, type Marks, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge judges examples, not a `stepsToEdge`: that they say the truth, and that each wrong
// version stored here gives a different answer on at least one of them. The first wrong version
// is the one the agent wrote along with its tests.

type StepsToEdge = (g: Grid<Marks>, d: Direction) => number;
type Example = Skeleton.Example;

/** The book's version. */
const right: StepsToEdge = (g, d) => {
  switch (d) {
    case "north":
      return g.height - 1 - g.cursor.y;
    case "south":
      return g.cursor.y;
    case "east":
      return g.width - 1 - g.cursor.x;
    case "west":
      return g.cursor.x;
  }
};

const wrong: readonly { readonly what: string; readonly f: StepsToEdge }[] = [
  {
    what: "measures the north with the width (the agent's own version)",
    f: (g, d) => (d === "north" ? g.width - 1 - g.cursor.y : right(g, d)),
  },
  {
    what: "always counts at least one step",
    f: (g, d) => Math.max(1, right(g, d)),
  },
  {
    what: "measures the west as if it were the east",
    f: (g, d) => (d === "west" ? g.width - 1 - g.cursor.x : right(g, d)),
  },
  {
    what: "measures the south as if it were the north",
    f: (g, d) => (d === "south" ? g.height - 1 - g.cursor.y : right(g, d)),
  },
];

/** The example's grid, or the reason it can't be read. */
function gridOf(e: Example): Grid<Marks> | string {
  try {
    return fromText(e.grid);
  } catch (err) {
    if (err instanceof Failure) return err.reason;
    throw err;
  }
}

/** Whether some example that says the truth gives a different answer with `f`. A wrong example catches nothing. */
function catches(examples: readonly Example[], f: StepsToEdge): boolean {
  return examples.some((e) => {
    const g = gridOf(e);
    return typeof g !== "string" && right(g, e.direction) === e.expected && f(g, e.direction) !== e.expected;
  });
}

export const judge: Judge<typeof Skeleton> = {
  name: "The agent's tests",
  cases: [
    {
      name: "every grid is well written",
      check: ({ examples }) => {
        examples.forEach((e, i) => {
          const g = gridOf(e);
          if (typeof g === "string") throw new Error(`Example ${i + 1}: the grid can't be read: ${g}.`);
        });
      },
    },
    {
      name: "every example says the truth",
      check: ({ examples }) => {
        examples.forEach((e, i) => {
          const g = gridOf(e);
          if (typeof g === "string") return;
          const truth = right(g, e.direction);
          if (truth !== e.expected) {
            throw new Error(
              `Example ${i + 1} (towards the ${e.direction}, on a ${g.width} by ${g.height} grid with the cursor at (${g.cursor.x}, ${g.cursor.y})) expects ${e.expected}, but the right answer is ${truth}.`,
            );
          }
        });
      },
    },
    ...wrong.map((w) => ({
      name: `some example catches the version that ${w.what}`,
      check: ({ examples }: typeof Skeleton) => {
        if (!catches(examples, w.f)) {
          throw new Error(`A version that ${w.what} gives the expected answer on every one of your examples.`);
        }
      },
    })),
  ],
};
