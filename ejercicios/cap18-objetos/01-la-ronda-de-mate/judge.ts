// The book's judge for this exercise. It only uses the class's public surface.
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** Requires that `f` fails with a reason that contains `reason`. */
function expectFailureOf(what: string, f: () => unknown, reason: string): void {
  try {
    f();
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (message.includes(reason)) return;
    throw new Error(`${what}: it was expected to fail with "...${reason}...", but it failed with "${message}".`);
  }
  throw new Error(`${what}: it was expected to fail with "...${reason}...", but it didn't fail.`);
}

/** The next `n` people who get the mate. */
function turns(round: { next(): string }, n: number): string {
  const names: string[] = [];
  for (let i = 0; i < n; i++) names.push(round.next());
  return names.join(", ");
}

export const judge: Judge<typeof Skeleton> = {
  name: "A round of mate",
  cases: [
    {
      name: "with only the cebador, the mate always comes back to the cebador",
      check: ({ MateRound }) => {
        expectEqual("three turns", turns(new MateRound("Ana"), 3), "Ana, Ana, Ana");
      },
    },
    {
      name: "the mate goes around in the order people joined, and starts over",
      check: ({ MateRound }) => {
        const round = new MateRound("Ana");
        round.join("Beto");
        round.join("Caro");
        expectEqual("seven turns", turns(round, 7), "Ana, Beto, Caro, Ana, Beto, Caro, Ana");
        expectEqual("the people", round.people().join(", "), "Ana, Beto, Caro");
      },
    },
    {
      name: "someone who joins in the middle of a lap gets it at the end of that lap",
      check: ({ MateRound }) => {
        const round = new MateRound("Ana");
        round.join("Beto");
        round.join("Caro");
        expectEqual("first turn", turns(round, 1), "Ana");
        round.join("Dani");
        expectEqual("next turns", turns(round, 4), "Beto, Caro, Dani, Ana");
      },
    },
    {
      name: "someone who joins right after a lap closes waits for the cebador's turn",
      check: ({ MateRound }) => {
        const round = new MateRound("Ana");
        round.join("Beto");
        expectEqual("a whole lap", turns(round, 2), "Ana, Beto");
        round.join("Caro");
        expectEqual("next turns", turns(round, 3), "Ana, Beto, Caro");
      },
    },
    {
      name: "if someone who already had it leaves, whoever was next stays next",
      check: ({ MateRound }) => {
        const round = new MateRound("Ana");
        for (const name of ["Beto", "Caro", "Dani"]) round.join(name);
        expectEqual("first turns", turns(round, 3), "Ana, Beto, Caro");
        round.leave("Beto");
        expectEqual("next turns", turns(round, 3), "Dani, Ana, Caro");
      },
    },
    {
      name: "if the one who was next leaves, the one after gets it",
      check: ({ MateRound }) => {
        const round = new MateRound("Ana");
        for (const name of ["Beto", "Caro", "Dani"]) round.join(name);
        expectEqual("first turns", turns(round, 2), "Ana, Beto");
        round.leave("Caro");
        expectEqual("next turns", turns(round, 2), "Dani, Ana");
      },
    },
    {
      name: "if the last one leaves when it was their turn, the mate goes back to the cebador",
      check: ({ MateRound }) => {
        const round = new MateRound("Ana");
        round.join("Beto");
        round.join("Caro");
        expectEqual("first turns", turns(round, 2), "Ana, Beto");
        round.leave("Caro");
        expectEqual("next turns", turns(round, 3), "Ana, Beto, Ana");
      },
    },
    {
      name: "two rounds don't share people",
      check: ({ MateRound }) => {
        const kitchen = new MateRound("Ana");
        const office = new MateRound("Zoe");
        kitchen.join("Beto");
        expectEqual("the office", office.people().join(", "), "Zoe");
        expectEqual("office turns", turns(office, 2), "Zoe, Zoe");
      },
    },
    {
      name: "nobody joins twice, and the cebador doesn't leave",
      check: ({ MateRound }) => {
        const round = new MateRound("Ana");
        round.join("Beto");
        expectFailureOf("join Beto again", () => round.join("Beto"), "already in the round");
        expectFailureOf("the cebador leaves", () => round.leave("Ana"), "cebador");
        expectFailureOf("someone who isn't there leaves", () => round.leave("Caro"), "isn't in the round");
      },
    },
  ],
};
