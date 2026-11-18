/// <reference types="node" />
// Chapter 24: the walk of a bug through the lab, in the order the chapter tells it. Each step
// returns what the chapter shows; lab.test.ts compares it with the chapter's text.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { at, expectGrid, fromText, positions, run, sideBySide, toText, type Grid, type Marks } from "rune";
import { oneLineFix, readmeLine, whileIWasAtIt } from "./changes.ts";
import { chart } from "./demo/src/chart.ts";
import { buildDemo, commitStaged, demoFile, observe, ok, removeDemo, sh, verdict, type Verdict } from "./lab.ts";

/** Durations change on every run: the chapter shows them as "…". */
function withoutDurations(text: string): string {
  return text
    .split("\n")
    .filter((l) => !l.startsWith("ℹ duration_ms"))
    .map((l) => l.replace(/ \(\d+(\.\d+)?ms\)$/, ""))
    .join("\n");
}

function showVerdict(v: Verdict): string {
  return v.kind === "done" ? "done" : ["not done:", ...v.reasons.map((r) => `  - ${r}`)].join("\n");
}

export interface Walk {
  readonly reproduce: { readonly status: number; readonly out: string };
  readonly suite: string;
  readonly log: string;
  readonly bisect: string;
  readonly culpritDiff: string;
  readonly mixedNumstat: string;
  readonly mixedReproduces: number;
  readonly fixNumstat: string;
  readonly fixReproduces: number;
  readonly gateNothingChanged: string;
  readonly gateNoRegression: string;
  readonly gateDone: string;
  readonly gateAfterCommit: string;
}

export const regressionName = "chart of a row of zeros has no green marks";

export const regressionTest = `import { test } from "node:test";
import assert from "node:assert/strict";
import { fromText, run, sameGrid } from "rune";
import { chart } from "../src/chart.ts";

// The reproduction, kept as a test so the bug can't come back.
test("${regressionName}", () => {
  const r = run(chart, fromText("| @ |   |"));
  assert.ok(sameGrid(r.grid, fromText("| @ |   |")));
});
`;

export function walk(): Walk {
  const demo = buildDemo();
  try {
    const { repo, root } = demo;
    const reproduce = sh(repo, "node", ["reproduce.ts"]);
    const suite = withoutDurations(sh(repo, "node", ["--test"]).out);
    const log = ok(repo, "git", ["log", "--oneline"]);

    const bisectStart = ok(repo, "git", ["bisect", "start", "HEAD", "v1.0"]);
    const bisect = `${bisectStart}\n${sh(repo, "git", ["bisect", "run", "node", "reproduce.ts"]).out}`;
    const culprit = ok(repo, "git", ["rev-parse", "--short", "refs/bisect/bad"]);
    ok(repo, "git", ["bisect", "reset"]);
    const culpritDiff = ok(repo, "git", ["show", "--format=", culprit, "--", "src/chart.ts"]);

    const gateNothingChanged = showVerdict(verdict(observe(repo, regressionName)));

    // One worktree and one branch per hypothesis.
    const mixed = join(root, "bar-chart-try-mixed");
    ok(repo, "git", ["worktree", "add", "-q", "-b", "try/mixed", mixed]);
    writeFileSync(join(mixed, "src/chart.ts"), whileIWasAtIt(readFileSync(join(mixed, "src/chart.ts"), "utf8")));
    writeFileSync(join(mixed, "README.md"), readFileSync(join(mixed, "README.md"), "utf8") + readmeLine);
    writeFileSync(join(mixed, "reproduce.ts"), demoFile("reproduce.ts"));
    const mixedReproduces = sh(mixed, "node", ["reproduce.ts"]).status;
    const mixedNumstat = ok(mixed, "git", ["diff", "--numstat"]);

    const fix = join(root, "bar-chart-try-guard");
    ok(repo, "git", ["worktree", "add", "-q", "-b", "try/guard", fix]);
    writeFileSync(join(fix, "src/chart.ts"), oneLineFix(readFileSync(join(fix, "src/chart.ts"), "utf8")));
    writeFileSync(join(fix, "reproduce.ts"), demoFile("reproduce.ts"));
    const fixReproduces = sh(fix, "node", ["reproduce.ts"]).status;
    const fixNumstat = ok(fix, "git", ["diff", "--numstat"]);

    const gateNoRegression = showVerdict(verdict(observe(fix, regressionName)));
    mkdirSync(join(fix, "test"), { recursive: true });
    writeFileSync(join(fix, "test", "zeros.test.ts"), regressionTest);
    const gateDone = showVerdict(verdict(observe(fix, regressionName)));
    // The reproduction is outside the history; it stays out of the commit too.
    ok(fix, "git", ["add", "src", "test"]);
    commitStaged(fix, "Mark no top when every datum is zero, again");
    const gateAfterCommit = showVerdict(verdict(observe(fix, regressionName)));

    return {
      reproduce,
      suite,
      log,
      bisect,
      culpritDiff,
      mixedNumstat,
      mixedReproduces,
      fixNumstat,
      fixReproduces,
      gateNothingChanged,
      gateNoRegression,
      gateDone,
      gateAfterCommit,
    };
  } finally {
    removeDemo(demo);
  }
}

/** The film: the frame before the first green mark and the frame with it, side by side. */
export function film(): { readonly frames: number; readonly first: number; readonly text: string } {
  // #region film
  const r = run(chart, fromText(`
    |   |   |
    | @ |   |
  `), { trace: true });
  const greens = (g: Grid<Marks>): number => positions(g).filter((p) => at(g, p).green > 0).length;
  const first = r.trace.findIndex((g) => greens(g) > 0);
  const before = r.trace[first - 1];
  const after = r.trace[first];
  // #endregion
  if (before === undefined || after === undefined) throw new Error("the film has no green mark");
  return { frames: r.trace.length, first, text: sideBySide(toText(before), toText(after), [`frame ${first - 1}`, `frame ${first}`]) };
}

/** What a judge's case says about the bug: Rune's report, expected and actual side by side. */
export function report(): string {
  const g = fromText(`
    |   |   |
    | @ |   |
  `);
  try {
    expectGrid(run(chart, g), g);
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
  return "(it passed)";
}
