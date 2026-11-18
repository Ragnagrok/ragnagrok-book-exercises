/// <reference types="node" />
// The diffs chapter 28 shows are real: git writes them. Each one is made in a fresh repository
// in a temporary folder, from the files of ejemplos/cap28/cambios/<change>/{before,after}/ (a
// file ending in .txt is data: it goes into the repository without the .txt). Author, dates and
// configuration are fixed, so the same files always give the same diff and the same hashes.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Files of a repository: path inside the repository → content. */
export type Tree = ReadonlyMap<string, string>;

const here = path.dirname(fileURLToPath(import.meta.url));

/** The files under `dir`, with their paths relative to it (and without a final .txt). */
export function treeOf(dir: string): Tree {
  const tree = new Map<string, string>();
  if (!existsSync(dir)) return tree;
  const walk = (d: string): void => {
    for (const name of readdirSync(d).sort()) {
      const full = path.join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else tree.set(path.relative(dir, full).split(path.sep).join("/").replace(/\.txt$/, ""), readFileSync(full, "utf8"));
    }
  };
  walk(dir);
  return tree;
}

/** The before and after trees of ejemplos/cap28/cambios/<change>/. */
export function change(name: string): { readonly before: Tree; readonly after: Tree } {
  return { before: treeOf(path.join(here, "cambios", name, "before")), after: treeOf(path.join(here, "cambios", name, "after")) };
}

/** A file of this folder or a neighbor one, read as text. */
export function fileNextTo(relative: string): string {
  return readFileSync(path.join(here, relative), "utf8");
}

function git(cwd: string, args: readonly string[], when: string): string {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    env: {
      PATH: process.env.PATH ?? "",
      HOME: cwd,
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CONFIG_GLOBAL: "/dev/null",
      GIT_AUTHOR_NAME: "Agent",
      GIT_AUTHOR_EMAIL: "agent@example.com",
      GIT_COMMITTER_NAME: "Agent",
      GIT_COMMITTER_EMAIL: "agent@example.com",
      GIT_AUTHOR_DATE: when,
      GIT_COMMITTER_DATE: when,
    },
  });
}

function writeTree(repo: string, tree: Tree): void {
  for (const name of readdirSync(repo)) if (name !== ".git") rmSync(path.join(repo, name), { recursive: true });
  for (const [file, content] of tree) {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
    writeFileSync(path.join(repo, file), content);
  }
}

/** A repository with one commit per entry, in order, on the branch `main`. Returns its folder. */
function repositoryWith(commits: readonly { readonly message: string; readonly tree: Tree }[]): string {
  const repo = mkdtempSync(path.join(tmpdir(), "cap28-"));
  const when = "2026-11-16T12:00:00Z";
  git(repo, ["init", "-q", "-b", "main"], when);
  commits.forEach((c, i) => {
    writeTree(repo, c.tree);
    git(repo, ["add", "-A"], when);
    git(repo, ["commit", "-q", "--allow-empty", "-m", c.message], `2026-11-16T12:0${i}:00Z`);
  });
  return repo;
}

/** What `git diff` shows for the change from `before` to `after`. */
export function diffOf(before: Tree, after: Tree): string {
  const repo = repositoryWith([{ message: "before", tree: before }]);
  try {
    writeTree(repo, after);
    git(repo, ["add", "-A"], "2026-11-16T12:00:00Z");
    return git(repo, ["diff", "--cached", "--no-color", "--no-ext-diff"], "2026-11-16T12:00:00Z").trimEnd();
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
}

/** What `git log --oneline` shows after making those commits, the most recent first. */
export function logOf(commits: readonly { readonly message: string; readonly tree: Tree }[]): string {
  const repo = repositoryWith(commits);
  try {
    return git(repo, ["log", "--oneline", "--no-decorate", "--no-color"], "2026-11-16T12:00:00Z").trimEnd();
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
}
