// The book's judge for "El ranking de lluvia".
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";
import type { Week } from "./skeleton.ts";

function week(label: string, rainyDays: number, maxTemp: number): Week {
  return { label, rainyDays, maxTemp };
}

/** A fresh copy of the chapter's four weeks, every time. */
function fourWeeks(): Week[] {
  return [week("W1", 1, 24), week("W2", 3, 19), week("W3", 2, 21), week("W4", 0, 27)];
}

function labels(weeks: readonly Week[]): string[] {
  return weeks.map((w) => w.label);
}

export const judge: Judge<typeof Skeleton> = {
  name: "Rain ranking",
  cases: [
    {
      name: "the four weeks of the chapter, from the rainiest to the driest",
      check: ({ rankByRain }) => expectEqual("the labels of the ranking", labels(rankByRain(fourWeeks())), ["W2", "W3", "W1", "W4"]),
    },
    {
      name: "ties keep the order of the list",
      check: ({ rankByRain }) =>
        expectEqual("the labels of the ranking", labels(rankByRain([week("A", 1, 20), week("B", 2, 20), week("C", 1, 20), week("D", 2, 20)])), ["B", "D", "A", "C"]),
    },
    {
      name: "an empty list gives an empty ranking",
      check: ({ rankByRain }) => expectEqual("rankByRain([])", rankByRain([]), []),
    },
    {
      name: "the ranking has the same weeks, whole",
      check: ({ rankByRain }) => expectEqual("rankByRain([W1])", rankByRain([week("W1", 4, 18)]), [week("W1", 4, 18)]),
    },
    {
      name: "the list it receives stays as it was",
      check: ({ rankByRain }) => {
        const list = fourWeeks();
        rankByRain(list);
        expectEqual("the labels of the list after ranking it", labels(list), ["W1", "W2", "W3", "W4"]);
      },
    },
    {
      name: "the ranking is a new list: adding to it doesn't add to the list it received",
      check: ({ rankByRain }) => {
        const list = fourWeeks();
        const ranking = rankByRain(list);
        ranking.push(week("W5", 5, 16));
        expectEqual("how many weeks the list has", list.length, 4);
      },
    },
  ],
};
