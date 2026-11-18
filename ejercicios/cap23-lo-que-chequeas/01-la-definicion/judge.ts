import fc from "fast-check";
import type { Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge doesn't sort anything: it checks your definition. On pairs chosen by hand (each one
// is a mistake that a sorting function, or a definition, makes in real code) and on 500
// generated pairs, your `isSortingOf` has to say what's true.

type Pair = readonly [readonly number[], readonly number[]];

/** The truth, said another way: `output` is exactly `input` sorted. */
function truth([input, output]: Pair): boolean {
  const sorted = [...input].sort((a, b) => a - b);
  return sorted.length === output.length && sorted.every((x, i) => x === output[i]);
}

const show = ([input, output]: Pair): string => `input ${JSON.stringify(input)}, output ${JSON.stringify(output)}`;

/** Requires that `isSortingOf` say `expected` about the pair, with a message that says why. */
function expectVerdict(isSortingOf: typeof Skeleton.isSortingOf, pair: Pair, expected: boolean, why: string): void {
  const said = isSortingOf(pair[0], pair[1]);
  if (said !== expected) {
    throw new Error(`For ${show(pair)}, your definition says ${String(said)}, and it should say ${String(expected)}: ${why}.`);
  }
}

/** The examples of the chapter, with their sorted output. */
const examples: readonly Pair[] = [
  [[], []],
  [[1], [1]],
  [[2, 1], [1, 2]],
  [[1, 2], [1, 2]],
  [[3, 1, 2], [1, 2, 3]],
  [[5, 4, 3, 2, 1], [1, 2, 3, 4, 5]],
  [[2, 2, 1], [1, 2, 2]],
  [[-1, 0, -3], [-3, -1, 0]],
  [[10, -10, 0, 5], [-10, 0, 5, 10]],
  [[7, 7, 7], [7, 7, 7]],
  [[4, 1, 3, 9, 7], [1, 3, 4, 7, 9]],
  [[100, 50, 75, 25], [25, 50, 75, 100]],
];

/** A generated pair: a list, and an output that is sometimes its sorted version and sometimes almost. */
const pairs: fc.Arbitrary<Pair> = fc.array(fc.integer({ min: -5, max: 5 }), { maxLength: 8 }).chain((input) => {
  const sorted = [...input].sort((a, b) => a - b);
  const outputs: fc.Arbitrary<readonly number[]>[] = [
    fc.constant(sorted),
    fc.shuffledSubarray(input, { minLength: input.length, maxLength: input.length }),
    fc.array(fc.integer({ min: -5, max: 5 }), { maxLength: 8 }).map((ys) => [...ys].sort((a, b) => a - b)),
    fc.nat({ max: Math.max(0, sorted.length - 1) }).map((i) => sorted.filter((_, j) => j !== i)),
    fc.nat({ max: Math.max(0, sorted.length - 1) }).map((i) => sorted.flatMap((x, j) => (j === i ? [x, x] : [x]))),
    fc.nat({ max: Math.max(0, sorted.length - 1) }).map((i) => sorted.map((x, j) => (j === i ? x + 1 : x))),
  ];
  return fc.oneof(...outputs).map((output): Pair => [input, output]);
});

export const judge: Judge<typeof Skeleton> = {
  name: "The definition of sorting",
  cases: [
    {
      name: "it accepts the sorted output of each of the chapter's twelve examples",
      check: ({ isSortingOf }) => {
        for (const pair of examples) expectVerdict(isSortingOf, pair, true, "that's the input, sorted");
      },
    },
    {
      name: "it rejects an output that isn't in order",
      check: ({ isSortingOf }) => {
        expectVerdict(isSortingOf, [[1, 2], [2, 1]], false, "2 comes before 1");
        expectVerdict(isSortingOf, [[3, 1, 2], [1, 3, 2]], false, "3 comes before 2");
      },
    },
    {
      name: "it rejects the empty list as the sorted version of a list that isn't empty",
      check: ({ isSortingOf }) => expectVerdict(isSortingOf, [[3, 1, 2], []], false, "an empty list is in order, but the numbers are gone"),
    },
    {
      name: "it rejects an output that lost a repeated number",
      check: ({ isSortingOf }) => expectVerdict(isSortingOf, [[2, 2, 1], [1, 2]], false, "the input has two 2s"),
    },
    {
      name: "it counts: the same numbers, a different number of times, isn't a sorting",
      check: ({ isSortingOf }) => expectVerdict(isSortingOf, [[1, 2, 2], [1, 1, 2]], false, "the input has one 1 and two 2s"),
    },
    {
      name: "it rejects an output with a number the input doesn't have",
      check: ({ isSortingOf }) => {
        expectVerdict(isSortingOf, [[], [0]], false, "the input is empty");
        expectVerdict(isSortingOf, [[3, 1, 2], [1, 2, 4]], false, "the input has a 3 and no 4");
        expectVerdict(isSortingOf, [[1], [1, 1]], false, "the input has a single 1");
      },
    },
    {
      name: "it says the truth on 500 generated pairs",
      check: ({ isSortingOf }) => {
        const r = fc.check(
          fc.property(pairs, (pair) => isSortingOf(pair[0], pair[1]) === truth(pair)),
          { seed: 23, numRuns: 500 },
        );
        if (r.failed && r.counterexample !== null) {
          const [pair] = r.counterexample;
          throw new Error(`For ${show(pair)}, your definition says ${String(isSortingOf(pair[0], pair[1]))}, and the truth is ${String(truth(pair))}.`);
        }
      },
    },
  ],
};
