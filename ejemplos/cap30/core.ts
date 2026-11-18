// Chapter 30's server, the core: it decides what to answer to each request, and does nothing
// else. No network, no Node: it compiles in the browser too, and it's tested without starting
// any server. The shell (server.ts) receives the requests and does what the core decided.

import { page } from "./html.ts";

// #region types
export interface HttpRequest {
  readonly method: string;
  readonly path: string;
  readonly body: string;
}

export interface HttpResponse {
  readonly status: number;
  readonly contentType: string;
  readonly body: string;
}
// #endregion

export interface Exercise {
  readonly id: string;
  readonly chapter: number;
}

export interface NewSubmission {
  readonly student: string;
  readonly exercise: string;
  readonly passed: boolean;
}

export interface Submission extends NewSubmission {
  readonly id: number;
}

export type Parsed<T> = { readonly kind: "ok"; readonly value: T } | { readonly kind: "error"; readonly reason: string };

// #region decision
/** What the core decided: answer this, or store this submission, or list the stored ones. */
export type Decision =
  | { readonly kind: "respond"; readonly response: HttpResponse }
  | { readonly kind: "create"; readonly submission: NewSubmission }
  | { readonly kind: "list" };
// #endregion

function json(status: number, value: unknown): Decision {
  return { kind: "respond", response: { status, contentType: "application/json", body: JSON.stringify(value) } };
}

const methodNotAllowed: Decision = json(405, { error: "method not allowed" });

/** A new submission out of whatever came in the body, or the reason it isn't one (chapter 19: parse, don't validate). */
export function parseNewSubmission(value: unknown): Parsed<NewSubmission> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return { kind: "error", reason: "the body has to be an object" };
  const student: unknown = Reflect.get(value, "student");
  const exercise: unknown = Reflect.get(value, "exercise");
  const passed: unknown = Reflect.get(value, "passed");
  if (typeof student !== "string" || student === "") return { kind: "error", reason: "student has to be a non-empty text" };
  if (typeof exercise !== "string") return { kind: "error", reason: "exercise has to be a text" };
  if (typeof passed !== "boolean") return { kind: "error", reason: "passed has to be true or false" };
  return { kind: "ok", value: { student, exercise, passed } };
}

// #region new-submission
function newSubmission(body: string, exercises: readonly Exercise[]): Decision {
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    return json(400, { error: "the body isn't JSON" });
  }
  const parsed = parseNewSubmission(value);
  if (parsed.kind === "error") return json(400, { error: parsed.reason });
  if (!exercises.some((e) => e.id === parsed.value.exercise)) {
    return json(404, { error: `there is no exercise ${parsed.value.exercise}` });
  }
  return { kind: "create", submission: parsed.value };
}
// #endregion

// #region route
export function route(req: HttpRequest, exercises: readonly Exercise[], latest: readonly Submission[]): Decision {
  const [first, second, ...rest] = req.path.split("/").slice(1);
  if (req.path === "/") {
    if (req.method !== "GET") return methodNotAllowed;
    return { kind: "respond", response: { status: 200, contentType: "text/html; charset=utf-8", body: page(exercises, latest) } };
  }
  if (first === "exercises" && second === undefined) {
    return req.method === "GET" ? json(200, exercises) : methodNotAllowed;
  }
  if (first === "exercises" && second !== undefined && rest.length === 0) {
    if (req.method !== "GET") return methodNotAllowed;
    const found = exercises.find((e) => e.id === second);
    return found === undefined ? json(404, { error: `there is no exercise ${second}` }) : json(200, found);
  }
  if (first === "submissions" && second === undefined) {
    if (req.method === "GET") return { kind: "list" };
    if (req.method === "POST") return newSubmission(req.body, exercises);
    return methodNotAllowed;
  }
  return json(404, { error: "not found" });
}
// #endregion
