import fc from "fast-check";
import { sameValue, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The full specification of `rank`: precondition, result, examples and properties (chapter 25).
// The examples come first; the properties run on lists that fast-check generates within the
// precondition: grades from 1 to 10 or none, and no name twice.

type Rank = typeof Skeleton.rank;
type Student = Skeleton.Student;

const s = (name: string, grade?: number): Student => ({ name, grade });

/** A list as the messages show it: `[Eva 9, Ana 7, Luis -]`. */
function show(students: readonly Student[]): string {
  return `[${students.map((x) => `${x.name} ${x.grade === undefined ? "-" : String(x.grade)}`).join(", ")}]`;
}

/** The order of the specification, one pair at a time. */
function mayGoBefore(a: Student, b: Student): boolean {
  if (a.grade !== undefined && b.grade === undefined) return true;
  if (a.grade === undefined && b.grade !== undefined) return false;
  if (a.grade !== undefined && b.grade !== undefined && a.grade !== b.grade) return a.grade > b.grade;
  return a.name.localeCompare(b.name) <= 0;
}

function inOrder(students: readonly Student[]): boolean {
  return students.every((x, i) => {
    const next = students[i + 1];
    return next === undefined || mayGoBefore(x, next);
  });
}

/** The same students, whatever the order: both lists, by name, are the same list. */
function sameStudents(a: readonly Student[], b: readonly Student[]): boolean {
  const byName = (xs: readonly Student[]): Student[] => [...xs].sort((x, y) => x.name.localeCompare(y.name));
  return sameValue(byName(a), byName(b));
}

function expectRank(rank: Rank, input: readonly Student[], expected: readonly Student[]): void {
  const actual = rank(input);
  if (!sameValue(actual, expected)) {
    throw new Error(`rank(${show(input)}): expected ${show(expected)}, but got ${show(actual)}.`);
  }
}

const names = ["Ana", "Eva", "Juan", "Luis", "Sol", "Teo", "Zoe", "Bruno"];

/** Lists within the precondition: grades from 1 to 10 or none, and no name twice. */
const classes: fc.Arbitrary<Student[]> = fc.uniqueArray(
  fc.record({ name: fc.constantFrom(...names), grade: fc.option(fc.integer({ min: 1, max: 10 }), { nil: undefined }) }),
  { selector: (x) => x.name, maxLength: names.length },
);

/** Runs a property over generated lists and throws with the smallest counterexample. */
function forAll(what: string, property: (students: Student[]) => boolean): void {
  const r = fc.check(fc.property(classes, property), { seed: 25, numRuns: 300 });
  if (r.failed && r.counterexample !== null) {
    throw new Error(`${what}: it doesn't hold for ${show(r.counterexample[0])}.`);
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "Rank by grade",
  cases: [
    {
      name: "the request's first example",
      check: ({ rank }) => expectRank(rank, [s("Ana", 7), s("Eva", 9), s("Juan", 4)], [s("Eva", 9), s("Ana", 7), s("Juan", 4)]),
    },
    {
      name: "the request's second example: 10 is higher than 6",
      check: ({ rank }) => expectRank(rank, [s("Luis", 6), s("Sol", 10)], [s("Sol", 10), s("Luis", 6)]),
    },
    { name: "the empty list", check: ({ rank }) => expectRank(rank, [], []) },
    {
      name: "a tie goes by name",
      check: ({ rank }) => expectRank(rank, [s("Luis", 8), s("Eva", 9), s("Ana", 8)], [s("Eva", 9), s("Ana", 8), s("Luis", 8)]),
    },
    {
      name: "the students without a grade stay, at the end, by name",
      check: ({ rank }) => expectRank(rank, [s("Sol"), s("Juan", 4), s("Ana")], [s("Juan", 4), s("Ana"), s("Sol")]),
    },
    {
      name: "property: the same students come out, none lost and none added",
      check: ({ rank }) => forAll("the same students", (xs) => sameStudents(rank(xs), xs)),
    },
    {
      name: "property: what comes out is in order",
      check: ({ rank }) => forAll("in order", (xs) => inOrder(rank(xs))),
    },
    {
      name: "property: the result doesn't depend on the order the list comes in",
      check: ({ rank }) => forAll("the same result for the list reversed", (xs) => sameValue(rank(xs), rank([...xs].reverse()))),
    },
    {
      name: "property: it doesn't change the list it receives",
      check: ({ rank }) =>
        forAll("the list unchanged", (xs) => {
          const before = [...xs];
          rank(xs);
          return sameValue(xs, before);
        }),
    },
  ],
};
