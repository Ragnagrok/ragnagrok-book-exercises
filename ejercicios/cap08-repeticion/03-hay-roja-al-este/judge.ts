// The book's judge for this exercise.
import { fromText, run, expectFailure, expectGrid, expectEqual, type Cursor, type Grid, type Judge, type Marks, type Result } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** Runs the question once on `initial`, and keeps what it answered and how the grid ended up. */
function ask(question: (c: Cursor) => boolean, initial: Grid<Marks>): { answer: boolean | undefined; result: Result } {
  let answer: boolean | undefined;
  const result = run((c) => {
    answer = question(c);
  }, initial);
  return { answer, result };
}

const withRedToTheEast = fromText("| @ | R1 |   |");
const noRedToTheEast = fromText("| @ B1 | G2 | R1 |");

export const judge: Judge<typeof Skeleton> = {
  name: "Is there a red to the east?",
  cases: [
    {
      name: "with a red to the east, it says yes",
      check: ({ redToTheEast }) => expectEqual("the answer", ask(redToTheEast, withRedToTheEast).answer, true),
    },
    {
      name: "with no reds to the east (even if there are reds farther away), it says no",
      check: ({ redToTheEast }) => expectEqual("the answer", ask(redToTheEast, noRedToTheEast).answer, false),
    },
    {
      name: "it doesn't change the grid: the cursor stays where it was",
      check: ({ redToTheEast }) => expectGrid(ask(redToTheEast, withRedToTheEast).result, withRedToTheEast),
    },
    {
      name: "it doesn't change the grid: nor the marks",
      check: ({ redToTheEast }) => expectGrid(ask(redToTheEast, noRedToTheEast).result, noRedToTheEast),
    },
    {
      name: "asking twice in a row gives the same answer",
      check: ({ redToTheEast }) => {
        const answers: boolean[] = [];
        run((c) => {
          answers.push(redToTheEast(c));
          answers.push(redToTheEast(c));
        }, withRedToTheEast);
        expectEqual("both answers", answers, [true, true]);
      },
    },
    {
      name: "with no cell to the east it fails, because the precondition doesn't hold",
      check: ({ redToTheEast }) => expectFailure(ask(redToTheEast, fromText("| R1 | @ |")).result, "east"),
    },
  ],
};
