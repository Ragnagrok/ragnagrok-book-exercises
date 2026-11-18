/**
 * Describes the number of the first bad version among `count` versions, numbered from 0.
 * `isGood(v)` answers whether version `v` works.
 *
 * Precondition: `count` is at least 2, version 0 is good, version `count - 1` is bad, and once a
 * version is bad, every later one is bad too.
 *
 * Asking costs: each call to `isGood` is building and trying a version. It has to ask as few
 * times as it can, halving the versions in doubt with each question.
 */
export function firstBad(count: number, isGood: (v: number) => boolean): number {
  // to do
  return count - 1;
}
