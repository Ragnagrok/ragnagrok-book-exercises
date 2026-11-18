// Chapter 23's tests: everything the chapter says about the tables, the three checks and the
// generate-and-prune count, and that its code blocks are the code of these files.
import { describe, expect, test } from "vitest";
import { outputInBook } from "../libro.ts";
import { blockInBook, regionOf } from "../cap21/regions.ts";
import { exampleScore, freshCheck, savedScore, table } from "./checks.ts";
import { chosen, firstAccepted, ratchet, someWrong, whereTheyFail } from "./outputs.ts";
import { typechecks, upToSize } from "./prune.ts";
import { examples, fromExamples, fromSaved, insertionSort, meetsSpec, saved } from "./sorting.ts";

const chapter = "23-lo-que-chequeas.md";

describe("what chapter 23 says", () => {
  test("its code blocks are this code", () => {
    expect(blockInBook(chapter, "spec")).toBe(regionOf("../cap23/sorting.ts", "spec"));
    expect(blockInBook(chapter, "implementations")).toBe(regionOf("../cap23/sorting.ts", "implementations"));
    expect(blockInBook(chapter, "expr")).toBe(regionOf("../cap23/prune.ts", "expr"));
    expect(blockInBook(chapter, "filters")).toBe(regionOf("../cap23/prune.ts", "filters"));
  });

  test("the twelve examples, the fifty saved cases, and the definition", () => {
    expect(examples).toHaveLength(12);
    expect(saved).toHaveLength(50);
    expect(Math.max(...examples.map(([xs]) => xs.length))).toBe(5);
    for (const [input, expected] of examples) expect(insertionSort(input)).toEqual(expected);
    expect(meetsSpec(() => [], [3, 1, 2])).toBe(false);
    expect(meetsSpec((xs) => [...new Set(xs)].sort((a, b) => a - b), [2, 2, 1])).toBe(false);
  });

  test("the table of the three checks, with seed 23 for the new lists", () => {
    expect(table(23)).toBe(outputInBook(chapter, "tres-chequeos"));
  });

  test("the tables fail the definition on new cases with any seed, and the real sort doesn't", () => {
    for (const seed of [1, 2, 3, 42, 2026]) {
      expect(freshCheck(insertionSort, seed)).toBe("OK (1000 new cases)");
      expect(freshCheck(fromExamples, seed)).toMatch(/^FAILED on /);
      expect(freshCheck(fromSaved, seed)).toMatch(/^FAILED on /);
    }
  });

  test("a function that returns the list as it came scores 4 of 12: the four examples already sorted", () => {
    const asItCame = (xs: readonly number[]): number[] => [...xs];
    expect(exampleScore(asItCame)).toBe("4/12");
    expect(exampleScore(fromSaved)).toBe("4/12");
    const sorted = examples.filter(([input, expected]) => input.length === expected.length && input.every((x, i) => x === expected[i]));
    expect(sorted.map(([input]) => input)).toEqual([[], [1], [1, 2], [7, 7, 7]]);
    expect(savedScore(fromExamples)).toBe("21/50");
  });

  test("the ratchet: the repo's numbers, from every program up to size 7", () => {
    expect(ratchet()).toBe(outputInBook(chapter, "trinquete"));
  });

  test("the types prune 96% of the candidates", () => {
    const all = upToSize(7);
    const typed = all.filter(typechecks).length;
    expect(Math.round((1 - typed / all.length) * 100)).toBe(96);
  });

  test("some of the 78, and where they fail", () => {
    expect(someWrong()).toBe(outputInBook(chapter, "algunos-equivocados"));
    expect(chosen.every((p) => outputInBook(chapter, "algunos-equivocados").includes(p))).toBe(true);
    // "Todos los 78 caen enseguida, en el 3 o en el 4."
    expect([...whereTheyFail().entries()].sort()).toEqual([
      [3, 46],
      [4, 32],
    ]);
  });

  test("the first program each filter accepts", () => {
    expect(firstAccepted()).toBe(outputInBook(chapter, "primeros-aceptados"));
  });
});
