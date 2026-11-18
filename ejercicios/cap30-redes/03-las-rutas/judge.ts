import { type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge judges your examples. It checks that each one says the truth (the book's router
// answers that status) and then runs them against five routers that agents write for this
// request. Each one gets a different detail wrong; your examples have to reject all five.

type Router = (method: string, path: string, body: string) => number;

const exercises = ["flag", "walk", "filter", "frame"];

/** What the body is: a good submission (and of which exercise), not JSON, or JSON that isn't a submission. */
type Body = { readonly kind: "submission"; readonly exercise: string } | { readonly kind: "not-json" } | { readonly kind: "not-a-submission" };

function readBody(body: string, strict: boolean): Body {
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    return { kind: "not-json" };
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return { kind: "not-a-submission" };
  const student = "student" in value ? value.student : undefined;
  const exercise = "exercise" in value ? value.exercise : undefined;
  const passed = "passed" in value ? value.passed : undefined;
  const passedOk = strict ? typeof passed === "boolean" : passed === true || passed === false || passed === "true" || passed === "false";
  if (typeof student !== "string" || student === "" || typeof exercise !== "string" || !passedOk) return { kind: "not-a-submission" };
  return { kind: "submission", exercise };
}

interface Options {
  readonly notAllowed: number;
  readonly prefix: boolean;
  readonly notJson: number;
  readonly checkExercise: boolean;
  readonly strict: boolean;
}

function router(o: Options): Router {
  return (method, path, body) => {
    const parts = path.split("/").slice(1);
    const [first, second] = parts;
    const allow = (m: string, status: number): number => (method === m ? status : o.notAllowed);
    if (path === "/") return allow("GET", 200);
    if (first === "exercises" && second === undefined) return allow("GET", 200);
    if (first === "exercises" && second !== undefined && (o.prefix || parts.length === 2)) {
      if (method !== "GET") return o.notAllowed;
      return exercises.includes(second) ? 200 : 404;
    }
    if (first === "submissions" && second === undefined) {
      if (method === "GET") return 200;
      if (method !== "POST") return o.notAllowed;
      const b = readBody(body, o.strict);
      switch (b.kind) {
        case "not-json":
          return o.notJson;
        case "not-a-submission":
          return 400;
        case "submission":
          return !o.checkExercise || exercises.includes(b.exercise) ? 201 : 404;
      }
    }
    return 404;
  };
}

const book: Options = { notAllowed: 405, prefix: false, notJson: 400, checkExercise: true, strict: true };

/** The book's router. */
export const right: Router = router(book);

export const answers: readonly { readonly what: string; readonly f: Router }[] = [
  { what: "answers 404 to a method that isn't allowed, instead of 405", f: router({ ...book, notAllowed: 404 }) },
  { what: "takes /exercises/flag/anything for /exercises/flag", f: router({ ...book, prefix: true }) },
  { what: "lets JSON.parse throw, and answers 500 when the body isn't JSON", f: router({ ...book, notJson: 500 }) },
  { what: "stores submissions of exercises that don't exist", f: router({ ...book, checkExercise: false }) },
  { what: 'accepts "true" and "false", as text, for passed', f: router({ ...book, strict: false }) },
];

export const judge: Judge<typeof Skeleton> = {
  name: "The routes",
  cases: [
    {
      name: "every example says the truth",
      check: ({ examples }) => {
        examples.forEach((e, i) => {
          const truth = right(e.method, e.path, e.body);
          if (truth !== e.status) {
            throw new Error(`Example ${i + 1} (${e.method} ${e.path}${e.body === "" ? "" : ` with ${e.body}`}) expects ${e.status}, but the request says ${truth}.`);
          }
        });
      },
    },
    ...answers.map((a) => ({
      name: `your examples reject the router that ${a.what}`,
      check: ({ examples }: typeof Skeleton) => {
        // A wrong example rejects nothing: only the ones that say the truth count.
        const rejected = examples.some((e) => right(e.method, e.path, e.body) === e.status && a.f(e.method, e.path, e.body) !== e.status);
        if (!rejected) throw new Error(`The router that ${a.what} answers what every one of your examples expects.`);
      },
    })),
  ],
};
