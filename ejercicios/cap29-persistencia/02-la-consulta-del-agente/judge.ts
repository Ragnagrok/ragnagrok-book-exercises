import fc from "fast-check";
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge can't run SQL in the browser, and it doesn't need to: what makes a query safe can be
// checked on the Query itself. The text can't depend on the values, and each value has to travel
// whole, as a parameter, with its own `?`.

type Filter = Skeleton.Filter;
type Find = typeof Skeleton.findSubmissions;

/** How many `?` there are in the text. */
function placeholders(sql: string): number {
  return [...sql].filter((ch) => ch === "?").length;
}

function describeFilter(f: Filter): string {
  return JSON.stringify(f);
}

/** Requires that the text of the query for `a` and for `b` is the same: they only differ in their values. */
function sameText(find: Find, a: Filter, b: Filter): void {
  const qa = find(a);
  const qb = find(b);
  if (qa.sql !== qb.sql) {
    throw new Error(
      `The text of the query changes with the values. For ${describeFilter(a)} it is:\n\n${qa.sql}\n\nand for ${describeFilter(b)}:\n\n${qb.sql}`,
    );
  }
}

/** Requires one `?` per parameter. */
function balanced(find: Find, f: Filter): void {
  const q = find(f);
  if (placeholders(q.sql) !== q.params.length) {
    throw new Error(`For ${describeFilter(f)} the query has ${placeholders(q.sql)} "?" and ${q.params.length} parameters:\n\n${q.sql}`);
  }
}

const names = ["Lucía", "D'Angelo", "' OR 1=1 --", "x'); DROP TABLE submissions; --", "\\'", ""];

export const judge: Judge<typeof Skeleton> = {
  name: "The agent's query",
  cases: [
    {
      name: "without filters, no parameters",
      check: ({ findSubmissions }) => {
        expectEqual("findSubmissions({}).params", findSubmissions({}).params, []);
        balanced(findSubmissions, {});
      },
    },
    {
      name: "the exercise travels as a parameter",
      check: ({ findSubmissions }) => {
        sameText(findSubmissions, { exercise: "flag" }, { exercise: "it's mine" });
        expectEqual('findSubmissions({ exercise: "flag" }).params', findSubmissions({ exercise: "flag" }).params, ["flag"]);
        balanced(findSubmissions, { exercise: "flag" });
      },
    },
    {
      name: "passed travels as a parameter, 1 or 0",
      check: ({ findSubmissions }) => {
        sameText(findSubmissions, { passed: true }, { passed: false });
        expectEqual("findSubmissions({ passed: true }).params", findSubmissions({ passed: true }).params, [1]);
        expectEqual("findSubmissions({ passed: false }).params", findSubmissions({ passed: false }).params, [0]);
      },
    },
    {
      name: "the text doesn't change with the student's name, whatever the name",
      check: ({ findSubmissions }) => {
        for (const n of names) sameText(findSubmissions, { student: "Lucía" }, { student: n });
      },
    },
    {
      name: "the name travels whole, as a parameter, with its own ?",
      check: ({ findSubmissions }) => {
        for (const n of names) {
          expectEqual(`findSubmissions({ student: ${JSON.stringify(n)} }).params`, findSubmissions({ student: n }).params, [n]);
          balanced(findSubmissions, { student: n });
        }
      },
    },
    {
      name: "any combination of filters, with any text",
      check: ({ findSubmissions }) => {
        const filters = fc.record(
          { student: fc.string({ maxLength: 12 }), exercise: fc.string({ maxLength: 12 }), passed: fc.boolean() },
          { requiredKeys: [] },
        );
        fc.assert(
          fc.property(filters, filters, (a, b) => {
            const shape = (f: Filter): string => [f.student !== undefined, f.exercise !== undefined, f.passed !== undefined].join();
            fc.pre(shape(a) === shape(b));
            sameText(findSubmissions, a, b);
            balanced(findSubmissions, a);
            const expected = [a.student, a.exercise, a.passed === undefined ? undefined : a.passed ? 1 : 0].filter((v) => v !== undefined);
            expectEqual(`findSubmissions(${describeFilter(a)}).params`, findSubmissions(a).params, expected);
          }),
        );
      },
    },
  ],
};
