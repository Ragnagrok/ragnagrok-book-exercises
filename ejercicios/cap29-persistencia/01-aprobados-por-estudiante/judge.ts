import fc from "fast-check";
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type Student = Skeleton.Student;
type Submission = Skeleton.Submission;

// The chapter's example tables.
const students: readonly Student[] = [
  { id: 1, name: "Lucía" },
  { id: 2, name: "Mateo" },
  { id: 3, name: "Sofía" },
  { id: 4, name: "Tomás" },
];

const submissions: readonly Submission[] = [
  { studentId: 1, exerciseId: "flag", passed: true },
  { studentId: 1, exerciseId: "walk", passed: false },
  { studentId: 1, exerciseId: "walk", passed: true },
  { studentId: 2, exerciseId: "flag", passed: false },
  { studentId: 2, exerciseId: "flag", passed: true },
  { studentId: 3, exerciseId: "filter", passed: false },
];

/** The book's version, to compare against on generated tables. */
function reference(st: readonly Student[], subs: readonly Submission[]): Skeleton.PassedRow[] {
  return st
    .map((s) => ({ name: s.name, passed: new Set(subs.filter((x) => x.studentId === s.id && x.passed).map((x) => x.exerciseId)).size }))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/** Tables that respect the precondition: unique ids and names, and submissions of existing students. */
const tables = fc
  .uniqueArray(fc.constantFrom("Ada", "Bea", "Ciro", "Dani", "Eva", "Fede", "Gael", "Hugo"), { maxLength: 6 })
  .chain((names) => {
    const st = names.map((name, i) => ({ id: 10 + ((i * 7) % 11), name }));
    const subs: fc.Arbitrary<Submission[]> =
      st.length === 0
        ? fc.constant<Submission[]>([])
        : fc.array(
            fc.record({
              studentId: fc.constantFrom(...st.map((s) => s.id)),
              exerciseId: fc.constantFrom("flag", "walk", "filter"),
              passed: fc.boolean(),
            }),
            { maxLength: 12 },
          );
    return fc.tuple(fc.constant(st), subs);
  });

export const judge: Judge<typeof Skeleton> = {
  name: "Passed per student",
  cases: [
    {
      name: "the chapter's tables",
      check: ({ passedPerStudent }) =>
        expectEqual("passedPerStudent(the chapter's tables)", passedPerStudent(students, submissions), [
          { name: "Lucía", passed: 2 },
          { name: "Mateo", passed: 1 },
          { name: "Sofía", passed: 0 },
          { name: "Tomás", passed: 0 },
        ]),
    },
    {
      name: "a student without submissions is there, with 0 (that's what LEFT JOIN is for)",
      check: ({ passedPerStudent }) =>
        expectEqual("passedPerStudent([Tomás], [])", passedPerStudent([{ id: 4, name: "Tomás" }], []), [{ name: "Tomás", passed: 0 }]),
    },
    {
      name: "passing the same exercise twice counts once (DISTINCT)",
      check: ({ passedPerStudent }) =>
        expectEqual(
          "two passes of flag",
          passedPerStudent(
            [{ id: 1, name: "Lucía" }],
            [
              { studentId: 1, exerciseId: "flag", passed: true },
              { studentId: 1, exerciseId: "flag", passed: true },
            ],
          ),
          [{ name: "Lucía", passed: 1 }],
        ),
    },
    {
      name: "a submission that didn't pass doesn't count",
      check: ({ passedPerStudent }) =>
        expectEqual(
          "one failed submission",
          passedPerStudent([{ id: 3, name: "Sofía" }], [{ studentId: 3, exerciseId: "filter", passed: false }]),
          [{ name: "Sofía", passed: 0 }],
        ),
    },
    {
      name: "sorted by name, not by id nor by the order of the table",
      check: ({ passedPerStudent }) =>
        expectEqual(
          "students given as Tomás (1), Ana (3), Mateo (2)",
          passedPerStudent(
            [
              { id: 1, name: "Tomás" },
              { id: 3, name: "Ana" },
              { id: 2, name: "Mateo" },
            ],
            [],
          ),
          [
            { name: "Ana", passed: 0 },
            { name: "Mateo", passed: 0 },
            { name: "Tomás", passed: 0 },
          ],
        ),
    },
    {
      name: "no students, no rows",
      check: ({ passedPerStudent }) => expectEqual("passedPerStudent([], [])", passedPerStudent([], []), []),
    },
    {
      name: "any tables that respect the precondition",
      check: ({ passedPerStudent }) => {
        fc.assert(
          fc.property(tables, ([st, subs]) => {
            expectEqual("passedPerStudent(generated tables)", passedPerStudent(st, subs), reference(st, subs));
          }),
        );
      },
    },
  ],
};
