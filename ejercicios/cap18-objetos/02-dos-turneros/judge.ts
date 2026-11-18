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

export const judge: Judge<typeof Skeleton> = {
  name: "Two ticket machines",
  cases: [
    {
      name: "a new ticket machine gives 1, 2, 3",
      check: ({ TicketMachine }) => {
        const t = new TicketMachine("bakery");
        expectEqual("three tickets", [t.take(), t.take(), t.take()], [1, 2, 3]);
      },
    },
    {
      name: "calling gives the tickets in order and leaves the rest waiting",
      check: ({ TicketMachine }) => {
        const t = new TicketMachine("bakery");
        t.takeMany(3);
        expectEqual("first call", t.call(), 1);
        expectEqual("waiting", t.waiting(), 2);
      },
    },
    {
      name: "a group of three takes three tickets in a row",
      check: ({ TicketMachine }) => {
        const t = new TicketMachine("bakery");
        t.take();
        expectEqual("the group's tickets", t.takeMany(3), [2, 3, 4]);
      },
    },
    {
      name: "with nobody waiting, calling fails",
      check: ({ TicketMachine }) => {
        const t = new TicketMachine("bakery");
        t.take();
        t.call();
        expectFailureOf("call with nobody waiting", () => t.call(), "nobody is waiting");
      },
    },
    {
      name: "the pharmacy's ticket machine starts at 1 even if the bakery's already gave numbers",
      check: ({ TicketMachine }) => {
        const bakery = new TicketMachine("bakery");
        bakery.takeMany(5);
        const pharmacy = new TicketMachine("pharmacy");
        expectEqual("the pharmacy's first ticket", pharmacy.take(), 1);
        expectEqual("waiting at the bakery", bakery.waiting(), 5);
      },
    },
    {
      name: "calling at one ticket machine doesn't call at the other",
      check: ({ TicketMachine }) => {
        const bakery = new TicketMachine("bakery");
        const pharmacy = new TicketMachine("pharmacy");
        bakery.take();
        pharmacy.take();
        bakery.call();
        expectEqual("waiting at the pharmacy", pharmacy.waiting(), 1);
      },
    },
  ],
};
