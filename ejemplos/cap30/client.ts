/// <reference types="node" />
// Chapter 30's client: it asks the server for an exercise with fetch, with a time limit, and
// parses what comes back before believing it.

import type { Exercise, Parsed } from "./core.ts";

/** An exercise out of whatever the server answered, or the reason it isn't one. */
export function parseExercise(value: unknown): Parsed<Exercise> {
  if (typeof value !== "object" || value === null) return { kind: "error", reason: "the answer isn't an object" };
  const id: unknown = Reflect.get(value, "id");
  const chapter: unknown = Reflect.get(value, "chapter");
  if (typeof id !== "string" || typeof chapter !== "number" || !Number.isInteger(chapter)) {
    return { kind: "error", reason: "the answer isn't an exercise" };
  }
  return { kind: "ok", value: { id, chapter } };
}

// #region fetch-exercise
export async function fetchExercise(base: string, id: string): Promise<Parsed<Exercise>> {
  const response = await fetch(`${base}/exercises/${encodeURIComponent(id)}`, {
    signal: AbortSignal.timeout(2000),
  });
  if (!response.ok) return { kind: "error", reason: `the server answered ${response.status}` };
  const value = await response.json();
  return parseExercise(value);
}
// #endregion
