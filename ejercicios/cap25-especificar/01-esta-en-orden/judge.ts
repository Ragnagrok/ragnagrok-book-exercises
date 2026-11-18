import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type IsRanked = typeof Skeleton.isRanked;
type Student = Skeleton.Student;

const s = (name: string, grade?: number): Student => ({ name, grade });

function expectRanked(isRanked: IsRanked, students: readonly Student[], expected: boolean): void {
  const shown = students.map((x) => `${x.name} ${x.grade === undefined ? "-" : String(x.grade)}`).join(", ");
  expectEqual(`isRanked([${shown}])`, isRanked(students), expected);
}

export const judge: Judge<typeof Skeleton> = {
  name: "Is it in order?",
  cases: [
    { name: "the empty list is in order", check: ({ isRanked }) => expectRanked(isRanked, [], true) },
    { name: "a list of one is in order, with or without a grade", check: ({ isRanked }) => {
      expectRanked(isRanked, [s("Ana", 7)], true);
      expectRanked(isRanked, [s("Ana")], true);
    } },
    { name: "the request's example, in order", check: ({ isRanked }) => expectRanked(isRanked, [s("Eva", 9), s("Ana", 7), s("Juan", 4)], true) },
    { name: "from lowest to highest isn't in order", check: ({ isRanked }) => expectRanked(isRanked, [s("Juan", 4), s("Ana", 7)], false) },
    {
      name: "a tie goes by name",
      check: ({ isRanked }) => {
        expectRanked(isRanked, [s("Ana", 8), s("Eva", 8)], true);
        expectRanked(isRanked, [s("Eva", 8), s("Ana", 8)], false);
      },
    },
    { name: "the same name twice with the same grade is in order", check: ({ isRanked }) => expectRanked(isRanked, [s("Ana", 8), s("Ana", 8)], true) },
    {
      name: "the students without a grade go at the end",
      check: ({ isRanked }) => {
        expectRanked(isRanked, [s("Juan", 4), s("Ana")], true);
        expectRanked(isRanked, [s("Ana"), s("Juan", 4)], false);
      },
    },
    {
      name: "the students without a grade go by name too",
      check: ({ isRanked }) => {
        expectRanked(isRanked, [s("Eva", 9), s("Ana"), s("Luis")], true);
        expectRanked(isRanked, [s("Eva", 9), s("Luis"), s("Ana")], false);
      },
    },
    {
      name: "a mistake far from the start counts too",
      check: ({ isRanked }) => expectRanked(isRanked, [s("Eva", 9), s("Ana", 7), s("Luis", 7), s("Juan", 4), s("Sol", 6)], false),
    },
    {
      name: "a grade 10 is higher than a grade 9 (numbers, not texts)",
      check: ({ isRanked }) => expectRanked(isRanked, [s("Sol", 10), s("Eva", 9)], true),
    },
  ],
};
