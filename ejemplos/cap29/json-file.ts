/// <reference types="node" />
// Section 29.2: the submissions in a JSON file. It works, until two programs use it at once.

import { readFileSync, writeFileSync } from "node:fs";

// #region json-file
export interface Submission {
  readonly student: string;
  readonly exercise: string;
  readonly passed: boolean;
}

export function save(path: string, submissions: readonly Submission[]): void {
  writeFileSync(path, JSON.stringify(submissions, null, 2));
}

export function load(path: string): Submission[] {
  const value: unknown = JSON.parse(readFileSync(path, "utf8"));
  return parseSubmissions(value);
}
// #endregion

/** What was in the file, as submissions; it throws if the file doesn't say that (chapter 19: parse, don't validate). */
export function parseSubmissions(value: unknown): Submission[] {
  if (!Array.isArray(value)) throw new Error("the file doesn't hold a list");
  return value.map((item: unknown, i) => {
    if (typeof item !== "object" || item === null) throw new Error(`item ${i} isn't an object`);
    const student: unknown = Reflect.get(item, "student");
    const exercise: unknown = Reflect.get(item, "exercise");
    const passed: unknown = Reflect.get(item, "passed");
    if (typeof student !== "string" || typeof exercise !== "string" || typeof passed !== "boolean") {
      throw new Error(`item ${i} isn't a submission`);
    }
    return { student, exercise, passed };
  });
}
