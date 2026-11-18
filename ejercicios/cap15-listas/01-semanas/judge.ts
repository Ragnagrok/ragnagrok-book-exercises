// The book's judge for "Semanas". It looks at what each function describes, and at the list it
// received, which none of them may change.
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";
import type { Week } from "./skeleton.ts";

function week(label: string, rainyDays: number, maxTemp: number): Week {
  return { label, rainyDays, maxTemp };
}

/** A fresh copy of the chapter's four weeks, every time, so that no case sees another's changes. */
function fourWeeks(): Week[] {
  return [week("W1", 1, 24), week("W2", 3, 19), week("W3", 2, 21), week("W4", 0, 27)];
}

export const judge: Judge<typeof Skeleton> = {
  name: "Weeks",
  cases: [
    {
      name: "daysWithoutRain: the four weeks of the chapter have 22 dry days",
      check: ({ daysWithoutRain }) => expectEqual("daysWithoutRain(the four weeks)", daysWithoutRain(fourWeeks()), 22),
    },
    {
      name: "daysWithoutRain: an empty list has 0",
      check: ({ daysWithoutRain }) => expectEqual("daysWithoutRain([])", daysWithoutRain([]), 0),
    },
    {
      name: "daysWithoutRain: a single week where it rained every day has 0",
      check: ({ daysWithoutRain }) => expectEqual("daysWithoutRain([W1 with 7 rainy days])", daysWithoutRain([week("W1", 7, 15)]), 0),
    },
    {
      name: "labelsAbove: keeps the order of the list",
      check: ({ labelsAbove }) => expectEqual("labelsAbove(the four weeks, 20)", labelsAbove(fourWeeks(), 20), ["W1", "W3", "W4"]),
    },
    {
      name: "labelsAbove: 'greater than' leaves out a week exactly at the temperature",
      check: ({ labelsAbove }) => expectEqual("labelsAbove(the four weeks, 24)", labelsAbove(fourWeeks(), 24), ["W4"]),
    },
    {
      name: "labelsAbove: when no week is above, an empty list",
      check: ({ labelsAbove }) => expectEqual("labelsAbove(the four weeks, 30)", labelsAbove(fourWeeks(), 30), []),
    },
    {
      name: "coldest: the week with the lowest maxTemp",
      check: ({ coldest }) => expectEqual("coldest(the four weeks)", coldest(fourWeeks()), week("W2", 3, 19)),
    },
    {
      name: "coldest: the coldest is the last one",
      check: ({ coldest }) =>
        expectEqual("coldest([W1 24°, W2 22°, W3 18°])", coldest([week("W1", 0, 24), week("W2", 0, 22), week("W3", 0, 18)]), week("W3", 0, 18)),
    },
    {
      name: "coldest: on a tie, the first of the tied weeks",
      check: ({ coldest }) =>
        expectEqual("coldest([W1 20°, W2 17°, W3 17°])", coldest([week("W1", 0, 20), week("W2", 1, 17), week("W3", 2, 17)]), week("W2", 1, 17)),
    },
    {
      name: "coldest: an empty list has no coldest week",
      check: ({ coldest }) => expectEqual("coldest([])", coldest([]), undefined),
    },
    {
      name: "coldest: works with temperatures below zero",
      check: ({ coldest }) =>
        expectEqual("coldest([W1 -2°, W2 -5°])", coldest([week("W1", 0, -2), week("W2", 0, -5)]), week("W2", 0, -5)),
    },
    {
      name: "none of the three changes the list it receives",
      check: ({ daysWithoutRain, labelsAbove, coldest }) => {
        const list = fourWeeks();
        daysWithoutRain(list);
        labelsAbove(list, 20);
        coldest(list);
        expectEqual("the list after calling the three functions", list, fourWeeks());
      },
    },
  ],
};
