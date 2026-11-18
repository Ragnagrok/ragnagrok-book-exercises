import type { Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The judge plays the history: for each case it decides which version is the first bad one,
// answers your questions, and counts them.

type FirstBad = typeof Skeleton.firstBad;

/** Runs `firstBad` on `count` versions whose first bad one is `culprit`. Returns the answer and how many questions it asked. */
function ask(firstBad: FirstBad, count: number, culprit: number): { readonly answer: number; readonly questions: number } {
  let questions = 0;
  const isGood = (v: number): boolean => {
    questions++;
    if (!Number.isInteger(v) || v < 0 || v >= count) {
      throw new Error(`With ${count} versions (0 to ${count - 1}), it asked about version ${v}, which doesn't exist.`);
    }
    if (questions > 2 * count + 10) {
      throw new Error(`With ${count} versions, it asked more than ${2 * count + 10} times: is there a loop that doesn't advance?`);
    }
    return v < culprit;
  };
  return { answer: firstBad(count, isGood), questions };
}

function expectFound(firstBad: FirstBad, count: number, culprit: number): number {
  const { answer, questions } = ask(firstBad, count, culprit);
  if (answer !== culprit) {
    throw new Error(`With ${count} versions whose first bad one is ${culprit}, it answered ${answer}.`);
  }
  return questions;
}

export const judge: Judge<typeof Skeleton> = {
  name: "Halving the history",
  cases: [
    {
      name: "with two versions, the bad one is the second",
      check: ({ firstBad }) => {
        expectFound(firstBad, 2, 1);
      },
    },
    {
      name: "with ten versions, it finds the first bad one wherever it is",
      check: ({ firstBad }) => {
        for (let culprit = 1; culprit < 10; culprit++) expectFound(firstBad, 10, culprit);
      },
    },
    {
      name: "the first bad version can be the one right after the first, or the last",
      check: ({ firstBad }) => {
        expectFound(firstBad, 37, 1);
        expectFound(firstBad, 37, 36);
      },
    },
    {
      name: "with any number of versions from 2 to 64, it finds it every time",
      check: ({ firstBad }) => {
        for (let count = 2; count <= 64; count++) {
          for (let culprit = 1; culprit < count; culprit++) expectFound(firstBad, count, culprit);
        }
      },
    },
    {
      name: "with 1000 versions, it never needs more than 12 questions",
      check: ({ firstBad }) => {
        for (const culprit of [1, 2, 499, 500, 501, 998, 999]) {
          const questions = expectFound(firstBad, 1000, culprit);
          if (questions > 12) {
            throw new Error(`With 1000 versions and the first bad one at ${culprit}, it asked ${questions} times. Halving, 12 are enough.`);
          }
        }
      },
    },
  ],
};
