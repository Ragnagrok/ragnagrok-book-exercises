// Chapter 23: the three checks of the repo's app/Main.hs, and the table they print.
import fc from "fast-check";
import { examples, fromExamples, fromSaved, insertionSort, meetsSpec, saved } from "./sorting.ts";

type Sort = (xs: readonly number[]) => number[];

/** How many of the examples give exactly the expected output. */
export function exampleScore(sort: Sort): string {
  const ok = examples.filter(([input, expected]) => {
    const output = sort(input);
    return output.length === expected.length && output.every((y, i) => y === expected[i]);
  });
  return `${ok.length}/${examples.length}`;
}

/** On how many saved cases the definition holds. */
export function savedScore(sort: Sort): string {
  return `${saved.filter((xs) => meetsSpec(sort, xs)).length}/${saved.length}`;
}

// #region fresh
/** The definition, on a thousand new lists. `seed` says which thousand. */
export function freshCheck(sort: Sort, seed: number): string {
  const lists = fc.array(fc.integer({ min: -10, max: 10 }), { maxLength: 10 });
  const r = fc.check(
    fc.property(lists, (xs) => meetsSpec(sort, xs)),
    { numRuns: 1000, seed },
  );
  if (!r.failed) return "OK (1000 new cases)";
  return r.counterexample === null ? "FAILED" : `FAILED on ${JSON.stringify(r.counterexample[0])}`;
}
// #endregion

/** The table: each implementation against the three checks. */
export function table(seed: number): string {
  const rows: readonly (readonly [string, Sort])[] = [
    ["insertionSort", insertionSort],
    ["fromExamples", fromExamples],
    ["fromSaved", fromSaved],
  ];
  const line = (a: string, b: string, c: string, d: string): string => `${a.padEnd(16)}${b.padEnd(11)}${c.padEnd(9)}${d}`;
  return [
    line("implementation", "examples", "saved", "fresh"),
    ...rows.map(([name, sort]) => line(name, exampleScore(sort), savedScore(sort), freshCheck(sort, seed))),
  ].join("\n");
}
