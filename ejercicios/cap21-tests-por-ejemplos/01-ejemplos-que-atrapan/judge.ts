import { Failure, requires, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge doesn't judge a `tallestColumn`: it judges your examples. First, that they say
// the truth (the book's version gives what they say). Then, for each wrong version an agent
// could plausibly write, that at least one of your examples catches it.

type TallestColumn = (data: readonly number[]) => number;
type Example = Skeleton.Example;

/** The book's version. */
const right: TallestColumn = (data) => {
  requires(data.length > 0, "there are no data");
  let best = 0;
  for (let i = 1; i < data.length; i++) {
    if (data[i] > data[best]) best = i;
  }
  return best;
};

/** Wrong versions, each with a mistake that appears in real code. */
const wrong: readonly { readonly what: string; readonly f: TallestColumn }[] = [
  {
    what: "never looks at the last datum",
    f: (data) => {
      requires(data.length > 0, "there are no data");
      let best = 0;
      for (let i = 1; i < data.length - 1; i++) {
        if (data[i] > data[best]) best = i;
      }
      return best;
    },
  },
  {
    what: "keeps the last of the largest on a tie",
    f: (data) => {
      requires(data.length > 0, "there are no data");
      let best = 0;
      for (let i = 1; i < data.length; i++) {
        if (data[i] >= data[best]) best = i;
      }
      return best;
    },
  },
  {
    what: "starts the largest at 0 instead of at the first datum",
    f: (data) => {
      requires(data.length > 0, "there are no data");
      let largest = 0;
      let best = 0;
      for (let i = 0; i < data.length; i++) {
        if (data[i] > largest) {
          largest = data[i];
          best = i;
        }
      }
      return best;
    },
  },
  {
    what: "gives 0 when there are no data, instead of failing",
    f: (data) => {
      let best = 0;
      for (let i = 1; i < data.length; i++) {
        if (data[i] > data[best]) best = i;
      }
      return best;
    },
  },
  {
    what: "gives the largest datum, not its position",
    f: (data) => {
      requires(data.length > 0, "there are no data");
      let best = 0;
      for (let i = 1; i < data.length; i++) {
        if (data[i] > data[best]) best = i;
      }
      return data[best];
    },
  },
];

/** What a version gives on some data: a position, or "failure". */
function outcome(f: TallestColumn, data: readonly number[]): number | "failure" {
  try {
    return f(data);
  } catch (e) {
    if (e instanceof Failure) return "failure";
    throw e;
  }
}

function show(e: Example): string {
  return `data [${e.data.join(", ")}], expected ${String(e.expected)}`;
}

/** Whether some example that says the truth gives a different answer with `f`. A wrong example catches nothing. */
function catches(examples: readonly Example[], f: TallestColumn): boolean {
  return examples.some((e) => outcome(right, e.data) === e.expected && outcome(f, e.data) !== e.expected);
}

export const judge: Judge<typeof Skeleton> = {
  name: "Examples that catch",
  cases: [
    {
      name: "every example says the truth",
      check: ({ examples }) => {
        for (const e of examples) {
          const truth = outcome(right, e.data);
          if (truth !== e.expected) {
            throw new Error(`The example (${show(e)}) is wrong: for those data the right answer is ${String(truth)}.`);
          }
        }
      },
    },
    ...wrong.map((w) => ({
      name: `some example catches the version that ${w.what}`,
      check: ({ examples }: typeof Skeleton) => {
        if (!catches(examples, w.f)) {
          throw new Error(`A version that ${w.what} gives the expected answer on every one of your examples, so they don't tell it apart from a right one.`);
        }
      },
    })),
  ],
};
