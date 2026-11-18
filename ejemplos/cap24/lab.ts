/// <reference types="node" />
// Chapter 24: the lab of github.com/Ragnagrok/debugging-in-the-age-of-agents, ported to
// TypeScript and to the bar chart of chapter 12. `buildDemo` builds a real git repository with
// ten small commits; one of them, titled as a tidy-up, changed what the chart does. The rest of
// this file is the lab: running the reproduction, the suite, and the gate that decides whether
// the work is done.
//
// The repository's history is made from the files in ./demo: the last commit is exactly
// demo/src/chart.ts and demo/test/chart.check.ts (which the book's tsc and lint check), and the
// earlier ones undo, one by one, what each commit did. Dates and authors are fixed, so the
// commit hashes are the same on every run.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const fromHere = (p: string): string => fileURLToPath(new URL(p, import.meta.url));

/** A file of the demo, as the book's repository has it. */
export function demoFile(p: string): string {
  return readFileSync(fromHere(`./demo/${p}`), "utf8");
}

/** Replaces `from` by `to` in `text`, and fails if `from` isn't there exactly once. */
export function replaceOnce(text: string, from: string, to: string): string {
  const first = text.indexOf(from);
  if (first < 0 || text.indexOf(from, first + 1) >= 0) throw new Error(`expected exactly one ${JSON.stringify(from.slice(0, 60))}`);
  return text.slice(0, first) + to + text.slice(first + from.length);
}

/** The text of a function's block, from its doc comment to its closing brace. */
function block(text: string, start: string): string {
  const from = text.indexOf(start);
  const end = text.indexOf("\n}\n", from);
  if (from < 0 || end < 0) throw new Error(`no block starting with ${start}`);
  return text.slice(from, end + 3);
}

const head = demoFile("src/chart.ts");
const testsAtHead = demoFile("test/chart.check.ts").replace(
  "// The project's tests, run with `node --test` (in the demo repository this file is\n// test/chart.test.ts).\n",
  "// The project's tests, run with `node --test`.\n",
);

const countBarsBlock = block(head, "/** Describes how many bars");
const totalDataBlock = block(head, "/** Describes the sum of the data");
const isTallestBlock = block(head, "/** Whether the current column's bar");

/** What each commit did, in the order they were made. */
export const commits = [
  "Add the bar chart",
  "Add tests for the chart",
  "Add countBars()",
  "Add tests for countBars",
  "Comment the cursor's path in chart()",
  "tidy: extract isTallest()",
  "Add a README",
  "Rename roomAbove to cellsAbove",
  "Add totalData()",
  "Release 1.1.0",
] as const;

/** src/chart.ts right after commit number `n` (from 1). */
export function chartAfter(n: number): string {
  let text = head;
  if (n < 9) text = replaceOnce(text, `\n${totalDataBlock}`, "");
  if (n < 8) text = text.replaceAll("cellsAbove", "roomAbove");
  if (n < 6) {
    text = replaceOnce(text, `${isTallestBlock}\n`, "");
    text = replaceOnce(text, "if (isTallest(c, maximum)) {", "if (maximum > 0 && datum(c) === maximum) {");
  }
  if (n < 5) text = replaceOnce(text, "  // Down to the data row, west to east one column at a time, and back to the corner.\n", "");
  if (n < 3) text = replaceOnce(text, `\n${countBarsBlock}`, "");
  return text;
}

/** The files each commit writes. */
function filesOf(n: number): Record<string, string> {
  const files: Record<string, string> = {};
  const pkg = (version: string): string => `{ "name": "bar-chart", "version": "${version}", "type": "module", "private": true }\n`;
  if (n === 1) files["package.json"] = pkg("1.0.0");
  if (n === 10) files["package.json"] = pkg("1.1.0");
  if ([1, 3, 5, 6, 8, 9].includes(n)) files["src/chart.ts"] = chartAfter(n);
  if (n === 2) files["test/chart.test.ts"] = `${testsAtHead.slice(0, testsAtHead.indexOf("\n// countBars\n"))}\n`;
  if (n === 4) files["test/chart.test.ts"] = testsAtHead;
  if (n === 7) files["README.md"] = "# bar-chart\n\nBar charts on a Rune grid: one bar of blue marks above each datum.\n";
  return files;
}

/** Runs a command and returns what it said. It doesn't throw: the exit code is part of the answer. */
export interface Ran {
  readonly status: number;
  readonly out: string;
}

const environment: NodeJS.ProcessEnv = {
  PATH: process.env["PATH"],
  HOME: process.env["HOME"],
  LANG: "C",
  NO_COLOR: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "Demo",
  GIT_AUTHOR_EMAIL: "demo@example.com",
  GIT_COMMITTER_NAME: "Demo",
  GIT_COMMITTER_EMAIL: "demo@example.com",
};

export function sh(cwd: string, command: string, args: readonly string[], env: NodeJS.ProcessEnv = {}): Ran {
  const r = spawnSync(command, args, { cwd, encoding: "utf8", env: { ...environment, ...env } });
  return { status: r.status ?? -1, out: `${r.stdout}${r.stderr}`.trimEnd() };
}

/** Like `sh`, but a non-zero exit code is an error. */
export function ok(cwd: string, command: string, args: readonly string[], env: NodeJS.ProcessEnv = {}): string {
  const r = sh(cwd, command, args, env);
  if (r.status !== 0) throw new Error(`${command} ${args.join(" ")} exited with ${r.status}:\n${r.out}`);
  return r.out;
}

/** Where the demo was built: `repo` is the repository; `root`, the folder that holds it and its worktrees. */
export interface Demo {
  readonly root: string;
  readonly repo: string;
}

/**
 * Builds the demo in a new temporary folder: Rune "installed" (a link to the book's rune/src),
 * the repository with its ten commits and the tag v1.0 on the third, and the reproduction
 * (reproduce.ts) at the root of the repository, outside the history.
 */
export function buildDemo(): Demo {
  const root = mkdtempSync(join(tmpdir(), "cap24-"));
  mkdirSync(join(root, "rune-package"));
  writeFileSync(join(root, "rune-package", "package.json"), '{ "name": "rune", "type": "module", "exports": { ".": "./src/index.ts" } }\n');
  symlinkSync(fromHere("../../rune/src"), join(root, "rune-package", "src"));
  mkdirSync(join(root, "node_modules"));
  symlinkSync(join(root, "rune-package"), join(root, "node_modules", "rune"));

  const repo = join(root, "bar-chart");
  mkdirSync(repo);
  ok(repo, "git", ["init", "-q", "-b", "main"]);
  commits.forEach((message, i) => {
    for (const [p, content] of Object.entries(filesOf(i + 1))) {
      mkdirSync(dirname(join(repo, p)), { recursive: true });
      writeFileSync(join(repo, p), content);
    }
    const date = `2026-11-${String(i + 1).padStart(2, "0")}T10:00:00Z`;
    ok(repo, "git", ["add", "-A"]);
    ok(repo, "git", ["commit", "-q", "-m", message], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
    if (i + 1 === 3) ok(repo, "git", ["tag", "v1.0"]);
  });
  writeFileSync(join(repo, "reproduce.ts"), demoFile("reproduce.ts"));
  return { root, repo };
}

export function removeDemo(d: Demo): void {
  rmSync(d.root, { recursive: true, force: true });
}

/** Commits what was added in `dir`, with a fixed date. */
export function commitStaged(dir: string, message: string): void {
  const date = "2026-11-16T10:00:00Z";
  ok(dir, "git", ["commit", "-q", "-m", message], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
}

// #region gate
/** What the environment saw, not what the agent says. */
export interface Observations {
  /** The reproduction, on a clean copy of the last commit: without the change. */
  readonly failsWithoutChange: boolean;
  /** The reproduction, on the working tree: with the change. */
  readonly passesWithChange: boolean;
  /** How many tests the suite ran, and how many failed. */
  readonly testsRun: number;
  readonly testsFailed: number;
  /** Whether the suite has the reproduction as a test, and it passed. */
  readonly regressionPassed: boolean;
}

export type Verdict = { readonly kind: "done" } | { readonly kind: "not done"; readonly reasons: readonly string[] };

/** The gate: the work isn't done until all of this is true. */
export function verdict(o: Observations): Verdict {
  const reasons: string[] = [];
  if (!o.passesWithChange) reasons.push("the reproduction still fails with your change");
  if (!o.failsWithoutChange) reasons.push("the reproduction passes without your change too: it doesn't reproduce anything");
  if (o.testsRun === 0) reasons.push("no tests ran");
  if (o.testsFailed > 0) reasons.push(`${o.testsFailed} tests failed`);
  if (!o.regressionPassed) reasons.push("the reproduction isn't kept as a test that passes");
  return reasons.length === 0 ? { kind: "done" } : { kind: "not done", reasons };
}
// #endregion

/** Looks: runs the reproduction with and without the change, and the whole suite, and reads the results. */
export function observe(dir: string, regression: string): Observations {
  const withChange = sh(dir, "node", ["reproduce.ts"]);
  const before = mkdtempSync(join(dirname(dir), "before-"));
  const clean = join(before, "tree");
  ok(dir, "git", ["worktree", "add", "-q", "--detach", clean, "HEAD"]);
  cpSync(join(dir, "reproduce.ts"), join(clean, "reproduce.ts"));
  const withoutChange = sh(clean, "node", ["reproduce.ts"]);
  ok(dir, "git", ["worktree", "remove", "--force", clean]);
  rmSync(before, { recursive: true, force: true });

  const suite = sh(dir, "node", ["--test", "--test-reporter=tap"]).out;
  const number = (label: string): number => Number(new RegExp(`^# ${label} (\\d+)$`, "m").exec(suite)?.[1] ?? "0");
  return {
    passesWithChange: withChange.status === 0,
    failsWithoutChange: withoutChange.status !== 0,
    testsRun: number("tests"),
    testsFailed: number("fail"),
    regressionPassed: new RegExp(`^ok \\d+ - ${regression}$`, "m").test(suite),
  };
}
