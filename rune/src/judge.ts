// Tools for the exercises' judges. When something fails, the message shows the expected grid
// and the one obtained side by side, as text: a person and an agent read it the same way.
//
// It doesn't depend on any test framework: if something doesn't hold, it throws an Error, and
// any framework counts that as a failed test.

import { sameValue } from "./basics.ts";
import type { Marks, Result } from "./cursor.ts";
import { sameGrid, type Grid } from "./grid.ts";
import { toText } from "./text.ts";

/** Puts two multi-line texts side by side, with a title above each one. */
export function sideBySide(left: string, right: string, titles: readonly [string, string] = ["expected", "actual"]): string {
  const a = [titles[0], "", ...left.split("\n")];
  const b = [titles[1], "", ...right.split("\n")];
  const width = Math.max(...a.map((l) => l.length));
  const lines: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    lines.push(`${(a[i] ?? "").padEnd(width)}    ${b[i] ?? ""}`.trimEnd());
  }
  return lines.join("\n");
}

function describe(r: Result): string {
  switch (r.kind) {
    case "ok":
      return "it ended fine";
    case "failure":
      return `it failed: ${r.reason}`;
    case "hung":
      return `it didn't end within ${r.steps} steps (a loop that doesn't advance?)`;
  }
}

/** Requires that the program ended fine, with exactly the `expected` grid. */
export function expectGrid(r: Result, expected: Grid<Marks>): void {
  if (r.kind !== "ok") {
    throw new Error(`The program was expected to end fine, but ${describe(r)}.\n\nGrid at that moment:\n${toText(r.grid)}`);
  }
  if (!sameGrid(r.grid, expected)) {
    throw new Error(`The final grid isn't the expected one.\n\n${sideBySide(toText(expected), toText(r.grid))}`);
  }
}

/** Requires that the program failed. If `reason` is given, the failure's reason must contain it. */
export function expectFailure(r: Result, reason?: string): void {
  if (r.kind !== "failure") {
    throw new Error(`The program was expected to fail, but ${describe(r)}.\n\nFinal grid:\n${toText(r.grid)}`);
  }
  if (reason !== undefined && !r.reason.includes(reason)) {
    throw new Error(`The program failed, but for another reason.\n\nexpected: ...${reason}...\nactual:   ${r.reason}`);
  }
}

// ---------------------------------------------------------------------------------------------
// Judges that don't depend on any test framework.
//
// A judge is a list of cases. Each case receives the implementation (what the reader's file
// exports, or the agent's, or the solution) and, if something doesn't hold, throws an Error with
// a message that makes sense without looking at the judge's code. The same judge runs in the
// repo (with vitest, through a three-line adapter) and on the web (with `judge`).

/** A case of the judge: a name that says what is expected, and the check. */
export interface Case<Implementation> {
  readonly name: string;
  readonly check: (implementation: Implementation) => void;
}

/** A judge: the cases that decide whether an exercise is right. */
export interface Judge<Implementation> {
  readonly name: string;
  readonly cases: readonly Case<Implementation>[];
}

/** What happened with one case. */
export type CaseResult =
  | { readonly name: string; readonly kind: "pass" }
  | { readonly name: string; readonly kind: "fail"; readonly message: string };

/** What the judge said about an implementation. */
export interface Report {
  readonly judge: string;
  readonly cases: readonly CaseResult[];
  readonly passed: number;
  readonly failed: number;
  /** Whether every case passed. */
  readonly approved: boolean;
}

function messageOf(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}

/** Runs every case of the judge against the implementation. A failing case doesn't stop the rest. */
export function judge<Implementation>(j: Judge<Implementation>, implementation: Implementation): Report {
  const cases: CaseResult[] = j.cases.map((c) => {
    try {
      c.check(implementation);
      return { name: c.name, kind: "pass" };
    } catch (e) {
      return { name: c.name, kind: "fail", message: messageOf(e) };
    }
  });
  const passed = cases.filter((c) => c.kind === "pass").length;
  return { judge: j.name, cases, passed, failed: cases.length - passed, approved: passed === cases.length };
}

/** The report as text: one line per case and, under each failure, its message. */
export function reportToText(report: Report): string {
  const lines = [`${report.judge}: ${report.passed} of ${report.cases.length} cases pass`];
  for (const c of report.cases) {
    if (c.kind === "pass") {
      lines.push(`  ✓ ${c.name}`);
    } else {
      lines.push(`  ✗ ${c.name}`);
      for (const l of c.message.split("\n")) lines.push(`      ${l}`.trimEnd());
    }
  }
  return lines.join("\n");
}

/** Shows a value readably, for a failure message. */
function show(v: unknown): string {
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number" || typeof v === "boolean" || v === undefined || v === null) return String(v);
  if (typeof v === "function") return "a function";
  return JSON.stringify(v);
}

export { sameValue };

/** Requires that `actual` equals `expected`. `what` says what was being looked at, for the message. */
export function expectEqual(what: string, actual: unknown, expected: unknown): void {
  if (!sameValue(actual, expected)) {
    throw new Error(`${what}: expected ${show(expected)}, but got ${show(actual)}.`);
  }
}
