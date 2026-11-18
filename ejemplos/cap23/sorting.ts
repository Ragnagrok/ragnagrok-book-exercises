// Chapter 23: a sample and a definition. A port to TypeScript of
// github.com/Ragnagrok/what-you-check-not-what-you-asked-for (src/Spec.hs, src/Examples.hs,
// src/Saved.hs and src/Implementations.hs): three ways of "sorting a list of numbers", and the
// checks they pass.

// #region spec
/** The definition of correct: the output is in order and has exactly the input's elements. */
export function meetsSpec(sort: (xs: readonly number[]) => number[], xs: readonly number[]): boolean {
  const ys = sort(xs);
  return inOrder(ys) && sameElements(xs, ys);
}

function inOrder(ys: readonly number[]): boolean {
  return ys.every((y, i) => i === 0 || (ys[i - 1] ?? y) <= y);
}

/** The same elements, as many times each: the order doesn't matter. */
function sameElements(xs: readonly number[], ys: readonly number[]): boolean {
  const count = (zs: readonly number[], n: number): number => zs.filter((z) => z === n).length;
  return xs.length === ys.length && xs.every((x) => count(xs, x) === count(ys, x));
}
// #endregion

// #region examples
/** A fixed suite of examples, written by hand: input and expected output. */
export const examples: readonly (readonly [readonly number[], readonly number[]])[] = [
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
// #endregion

/**
 * 50 random lists, drawn once and saved: the repo's src/Saved.hs (QuickCheck, seed 42), copied
 * as they are. From the moment they were saved, they're a fixed sample.
 */
export const saved: readonly (readonly number[])[] = [
  [4], [5, 9], [-8], [-7, -6, 6, -3, 1, 6, 8], [-8, 3, 3, -9, 10, -9, -3],
  [10, -9, 7, 10, -8, 2, 10, -4, -10], [-9, -3, -1, -6, 0, -4, -1, 2], [3, -4],
  [7, 3, -5, 6, 7, -10, -1], [-1], [-6], [-8], [-5], [6, 6, -2, -4, -10, 7, 2, -7, 9, -3], [-6],
  [7, 2, -4, -5, 0, 3, 0], [-2, -4, 1, 10, -9, -1, -10, 2, 5, 5], [9, 4, 9, 8], [],
  [-2, 8, -1, 4, -2, 3, 9, -4], [3], [7, -10], [-6, 4, 10], [], [], [8, 7, -2, 2, -9, 9], [],
  [-7], [], [6, -2, -3, 7, 2], [7, 6, 2, -6, -2], [-4], [10, 5, -5, 6, 6, -4], [-5, -7, 7, 7],
  [-2, -8], [5, 10, 5, -3, -3, 10, -6], [], [8, 7, -3, -2, -3, -5, -9, -6, -4], [-4],
  [-10, 10, -4, 1, 5, 2, -6, -8, -4], [2, 8, -5], [0, 10], [-4, -5, 7, 6, 6],
  [-5, 4, 2, 3, 7, -5, -2, -5, 1], [-7, -4, -4, -3, 2, 7, 4, 7], [-9, 0, -2, -4, 8, 4, -6, 4, 6],
  [-2, 2, 6, 9, 6, 9, -9, 3], [-10, 6, -5, 10], [-8, 8, -3, -6, -3, 6, 5, 6, 2, -9], [6],
];

// #region implementations
/** The real thing: each element goes into its place in what's already sorted. */
export function insertionSort(xs: readonly number[]): number[] {
  return xs.reduceRight<number[]>((sorted, x) => insert(x, sorted), []);
}

function insert(x: number, sorted: readonly number[]): number[] {
  const i = sorted.findIndex((y) => x <= y);
  return i < 0 ? [...sorted, x] : [...sorted.slice(0, i), x, ...sorted.slice(i)];
}

/** Looks the answer up in the examples; anything else comes back as it went in. */
export function fromExamples(xs: readonly number[]): number[] {
  const found = examples.find(([input]) => sameList(input, xs));
  return found === undefined ? [...xs] : [...found[1]];
}

/** The same trick, with a table of answers for the saved cases. */
export function fromSaved(xs: readonly number[]): number[] {
  const found = savedAnswers.find(([input]) => sameList(input, xs));
  return found === undefined ? [...xs] : [...found[1]];
}
// #endregion

/** The table `fromSaved` knows: each saved case with its answer, written by someone who knew it. */
const savedAnswers: readonly (readonly [readonly number[], readonly number[]])[] = saved.map((xs) => [xs, insertionSort(xs)]);

function sameList(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
