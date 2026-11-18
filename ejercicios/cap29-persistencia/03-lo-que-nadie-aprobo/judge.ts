import { type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge judges your examples. It checks that they respect the precondition and say the
// truth, and then runs them against four queries that agents write for this request. They
// can't run as SQL in the browser, so each one is here translated to TypeScript, row by row
// (ejemplos/cap29/persistencia.test.ts runs the real SQL on SQLite and checks that every
// translation gives the same rows). Each query is wrong in a different way; your examples
// have to reject all four.

type SubmissionRow = Skeleton.SubmissionRow;
type Unpassed = (exercises: readonly string[], submissions: readonly SubmissionRow[]) => string[];

function sorted(ids: readonly string[]): string[] {
  return [...ids].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function passedBySomeone(id: string, submissions: readonly SubmissionRow[]): boolean {
  return submissions.some((s) => s.exercise === id && s.passed);
}

/**
 * The book's query:
 *   SELECT e.id FROM exercises e
 *   WHERE NOT EXISTS (SELECT 1 FROM submissions s WHERE s.exercise_id = e.id AND s.passed = 1)
 *   ORDER BY e.id
 */
export const right: Unpassed = (exercises, submissions) => sorted(exercises.filter((id) => !passedBySomeone(id, submissions)));

export const answers: readonly { readonly what: string; readonly f: Unpassed }[] = [
  {
    // SELECT e.id FROM exercises e JOIN submissions s ON s.exercise_id = e.id
    // GROUP BY e.id HAVING MAX(s.passed) = 0 ORDER BY e.id
    what: "only looks at exercises someone handed in",
    f: (exercises, submissions) =>
      sorted(exercises.filter((id) => submissions.some((s) => s.exercise === id) && !passedBySomeone(id, submissions))),
  },
  {
    // SELECT DISTINCT exercise_id AS id FROM submissions WHERE passed = 0 ORDER BY id
    what: "lists the exercises someone failed",
    f: (_exercises, submissions) => sorted([...new Set(submissions.filter((s) => !s.passed).map((s) => s.exercise))]),
  },
  {
    // SELECT e.id FROM exercises e LEFT JOIN submissions s ON s.exercise_id = e.id
    // WHERE s.passed IS NULL OR s.passed = 0 ORDER BY e.id
    what: "puts the condition in WHERE instead of ON",
    f: (exercises, submissions) =>
      sorted(
        exercises.flatMap((id) => {
          const own = submissions.filter((s) => s.exercise === id);
          if (own.length === 0) return [id];
          return own.filter((s) => !s.passed).map(() => id);
        }),
      ),
  },
  {
    // The right query without its ORDER BY: the rows come in whatever order the table has.
    what: "has no ORDER BY",
    f: (exercises, submissions) => exercises.filter((id) => !passedBySomeone(id, submissions)),
  },
];

/** Why the example doesn't respect the precondition, or undefined if it does. */
function brokenPrecondition(e: Skeleton.Example): string | undefined {
  if (new Set(e.exercises).size !== e.exercises.length) return "an exercise id is repeated";
  const missing = e.submissions.find((s) => !e.exercises.includes(s.exercise));
  if (missing !== undefined) return `there is a submission of "${missing.exercise}", which isn't in exercises`;
  return undefined;
}

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/** Whether the example respects the precondition and expects what the right query gives. */
function truthful(e: Skeleton.Example): boolean {
  return brokenPrecondition(e) === undefined && sameList(right(e.exercises, e.submissions), e.expected);
}

export const judge: Judge<typeof Skeleton> = {
  name: "What nobody passed",
  cases: [
    {
      name: "every example respects the precondition and says the truth",
      check: ({ examples }) => {
        examples.forEach((e, i) => {
          const broken = brokenPrecondition(e);
          if (broken !== undefined) throw new Error(`Example ${i + 1} breaks the precondition: ${broken}.`);
          const truth = right(e.exercises, e.submissions);
          if (!sameList(truth, e.expected)) {
            throw new Error(`Example ${i + 1} expects ${JSON.stringify(e.expected)}, but what the request asks for is ${JSON.stringify(truth)}.`);
          }
        });
      },
    },
    ...answers.map((a) => ({
      name: `your examples reject the query that ${a.what}`,
      check: ({ examples }: typeof Skeleton) => {
        // A wrong example rejects nothing: only the ones that say the truth count.
        const rejected = examples.some((e) => truthful(e) && !sameList(a.f(e.exercises, e.submissions), e.expected));
        if (!rejected) throw new Error(`The query that ${a.what} gives exactly what every one of your examples expects.`);
      },
    })),
  ],
};
