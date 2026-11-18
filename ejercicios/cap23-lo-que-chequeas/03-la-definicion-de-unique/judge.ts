import fc from "fast-check";
import type { Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge uses your definition to judge what agents answered when they were asked for
// `unique`. It runs each answer on 300 generated lists that no agent saw, and asks your
// definition about each output. The right answers have to pass on every list; each wrong one
// has to be caught on some list.

type Unique = (xs: readonly number[]) => number[];

/** The examples that came with the request, and the ones the agents were shown. */
const shown: readonly (readonly [readonly number[], readonly number[]])[] = [
  [[3, 1, 3, 2, 1], [3, 1, 2]],
  [[], []],
  [[1, 1, 1], [1]],
  [[2, 1], [2, 1]],
];

const right: readonly { readonly what: string; readonly unique: Unique }[] = [
  {
    what: "goes through the list keeping each number the first time it sees it",
    unique: (xs) => {
      const kept: number[] = [];
      for (const x of xs) if (!kept.includes(x)) kept.push(x);
      return kept;
    },
  },
  { what: "uses a Set, which keeps the order in which numbers were added", unique: (xs) => [...new Set(xs)] },
  { what: "keeps each number at the position where it first appears", unique: (xs) => xs.filter((x, i) => xs.indexOf(x) === i) },
];

const wrong: readonly { readonly what: string; readonly unique: Unique }[] = [
  {
    what: "keeps the last appearance of each number instead of the first",
    unique: (xs) => xs.filter((x, i) => xs.lastIndexOf(x) === i),
  },
  {
    what: "removes the repeated numbers and sorts the result, \"so that it's tidy\"",
    unique: (xs) => [...new Set(xs)].sort((a, b) => a - b),
  },
  {
    what: "only removes a number when it repeats the one right before it",
    unique: (xs) => xs.filter((x, i) => i === 0 || xs[i - 1] !== x),
  },
  {
    what: "removes every number that appears more than once, the first appearance too",
    unique: (xs) => xs.filter((x) => xs.indexOf(x) === xs.lastIndexOf(x)),
  },
  {
    what: "looks the answer up among the examples it was shown, and returns anything else as it came",
    unique: (xs) => {
      const found = shown.find(([input]) => input.length === xs.length && input.every((x, i) => x === xs[i]));
      return found === undefined ? [...xs] : [...found[1]];
    },
  },
];

const lists = fc.array(fc.integer({ min: 0, max: 5 }), { maxLength: 10 });

/** A list on which your definition rejects what `unique` gives, if there is one among 300. */
function rejectedOn(uniqueSpec: typeof Skeleton.uniqueSpec, unique: Unique): readonly number[] | undefined {
  const r = fc.check(
    fc.property(lists, (xs) => uniqueSpec(xs, unique(xs))),
    { seed: 23, numRuns: 300 },
  );
  if (!r.failed) return undefined;
  return r.counterexample === null ? [] : r.counterexample[0];
}

export const judge: Judge<typeof Skeleton> = {
  name: "The definition of unique",
  cases: [
    {
      name: "your definition agrees with the request's examples",
      check: ({ uniqueSpec }) => {
        for (const [input, output] of shown) {
          if (!uniqueSpec(input, output)) {
            throw new Error(`The request says unique(${JSON.stringify(input)}) is ${JSON.stringify(output)}, and your definition says it isn't.`);
          }
        }
      },
    },
    ...right.map((x) => ({
      name: `it accepts the answer that ${x.what}`,
      check: ({ uniqueSpec }: typeof Skeleton) => {
        const xs = rejectedOn(uniqueSpec, x.unique);
        if (xs !== undefined) {
          throw new Error(`That answer is right, and your definition rejects it on ${JSON.stringify(xs)}, where it gives ${JSON.stringify(x.unique(xs))}.`);
        }
      },
    })),
    ...wrong.map((x) => ({
      name: `it catches the answer that ${x.what}`,
      check: ({ uniqueSpec }: typeof Skeleton) => {
        if (rejectedOn(uniqueSpec, x.unique) === undefined) {
          throw new Error(`On 300 lists nobody saw, your definition found nothing wrong with the answer that ${x.what}.`);
        }
      },
    })),
  ],
};
