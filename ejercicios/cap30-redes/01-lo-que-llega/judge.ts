import fc from "fast-check";
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type Parse = typeof Skeleton.parseNewSubmission;

/** Requires that `value` is rejected, whatever the reason says. */
function rejects(parse: Parse, what: string, value: unknown): void {
  const r = parse(value);
  if (r.kind !== "error") throw new Error(`${what} has to be rejected, and it was accepted as ${JSON.stringify(r.value)}.`);
  if (r.reason.trim() === "") throw new Error(`${what} was rejected without a reason. Whoever sent it needs to know what was wrong.`);
}

/** Requires that `value` is accepted as exactly `expected`. */
function accepts(parse: Parse, what: string, value: unknown, expected: Skeleton.NewSubmission): void {
  expectEqual(what, parse(value), { kind: "ok", value: expected });
}

export const judge: Judge<typeof Skeleton> = {
  name: "What comes in",
  cases: [
    {
      name: "a submission as it should come",
      check: ({ parseNewSubmission }) =>
        accepts(parseNewSubmission, "a good submission", { student: "Lucía", exercise: "flag", passed: true }, { student: "Lucía", exercise: "flag", passed: true }),
    },
    {
      name: "passed can be false",
      check: ({ parseNewSubmission }) =>
        accepts(parseNewSubmission, "a failed submission", { student: "Mateo", exercise: "walk", passed: false }, { student: "Mateo", exercise: "walk", passed: false }),
    },
    {
      name: "what isn't an object: null, a list, a text, a number",
      check: ({ parseNewSubmission }) => {
        rejects(parseNewSubmission, "null", null);
        rejects(parseNewSubmission, "a list", [{ student: "Lucía", exercise: "flag", passed: true }]);
        rejects(parseNewSubmission, "a text", "Lucía");
        rejects(parseNewSubmission, "a number", 7);
      },
    },
    {
      name: "a field that's missing",
      check: ({ parseNewSubmission }) => {
        rejects(parseNewSubmission, "an object without passed", { student: "Lucía", exercise: "flag" });
        rejects(parseNewSubmission, "an object without student", { exercise: "flag", passed: true });
        rejects(parseNewSubmission, "an empty object", {});
      },
    },
    {
      name: '"true" as text is not true',
      check: ({ parseNewSubmission }) => rejects(parseNewSubmission, 'passed: "true"', { student: "Lucía", exercise: "flag", passed: "true" }),
    },
    {
      name: "a student with no name",
      check: ({ parseNewSubmission }) => rejects(parseNewSubmission, 'student: ""', { student: "", exercise: "flag", passed: true }),
    },
    {
      name: "fields of the wrong type",
      check: ({ parseNewSubmission }) => {
        rejects(parseNewSubmission, "student: 7", { student: 7, exercise: "flag", passed: true });
        rejects(parseNewSubmission, "exercise: null", { student: "Lucía", exercise: null, passed: true });
        rejects(parseNewSubmission, "passed: 1", { student: "Lucía", exercise: "flag", passed: 1 });
      },
    },
    {
      name: "extra fields stay out of the result",
      check: ({ parseNewSubmission }) =>
        accepts(
          parseNewSubmission,
          "a submission with admin: true",
          { student: "Lucía", exercise: "flag", passed: true, admin: true, id: 99 },
          { student: "Lucía", exercise: "flag", passed: true },
        ),
    },
    {
      name: "whatever JSON.parse can give, it never throws",
      check: ({ parseNewSubmission }) => {
        fc.assert(
          fc.property(fc.jsonValue(), (value) => {
            const r = parseNewSubmission(value);
            if (r.kind !== "ok" && r.kind !== "error") throw new Error(`it returned ${JSON.stringify(r)}`);
          }),
        );
      },
    },
  ],
};
