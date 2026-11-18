import fc from "fast-check";
import { sameValue, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The judge of the core with a fifth state. First, every combination of state and event, one
// case per state, so the message says which one is wrong. Then two laws over sequences of
// events: a code is redeemed at most once, and a cancelled code never changes again.

type Code = Skeleton.Code;
type Event = Skeleton.Event;
type Decision = Skeleton.Decision;
type Step = typeof Skeleton.step;

const codes: readonly Code[] = ["available", "sold", "redeemed", "expired", "cancelled"];
const events: readonly Event[] = ["sale", "redemption", "expiry", "cancellation"];

const notifying = (next: Code): Decision => ({ next, commands: [{ kind: "notify", code: next }] });
const rejected = (code: Code, event: Event): Decision => ({ next: code, commands: [{ kind: "reject", event }] });

/** What the rules of the request say, written as a table. */
function expected(code: Code, event: Event): Decision {
  const moves: Partial<Record<Code, Partial<Record<Event, Decision>>>> = {
    available: { sale: notifying("sold"), expiry: { next: "expired", commands: [] }, cancellation: notifying("cancelled") },
    sold: { redemption: notifying("redeemed"), expiry: { next: "expired", commands: [] }, cancellation: notifying("cancelled") },
  };
  return moves[code]?.[event] ?? rejected(code, event);
}

function show(d: Decision): string {
  const commands = d.commands.map((c) => (c.kind === "notify" ? `notify ${c.code}` : `reject ${c.event}`));
  return `next ${d.next}, commands [${commands.join(", ")}]`;
}

/** Runs the events from an available code: the states it goes through, the first one included. */
function walk(step: Step, evs: readonly Event[]): Code[] {
  const states: Code[] = ["available"];
  let code: Code = "available";
  for (const e of evs) {
    code = step(code, e).next;
    states.push(code);
  }
  return states;
}

const sequences = fc.array(fc.constantFrom(...events), { maxLength: 30 });

function counterexample(step: Step, law: (states: readonly Code[]) => boolean): string | undefined {
  const r = fc.check(
    fc.property(sequences, (evs) => law(walk(step, evs))),
    { seed: 27, numRuns: 500 },
  );
  return r.failed ? JSON.stringify(r.counterexample?.[0]) : undefined;
}

export const judge: Judge<typeof Skeleton> = {
  name: "One more state",
  cases: [
    ...codes.map((code) => ({
      name: `from ${code}, each event gives what the rules say`,
      check: ({ step }: typeof Skeleton) => {
        for (const event of events) {
          const actual = step(code, event);
          const wanted = expected(code, event);
          if (!sameValue(actual, wanted)) {
            throw new Error(`step("${code}", "${event}") gives ${show(actual)}; the rules say ${show(wanted)}.`);
          }
        }
      },
    })),
    {
      name: "whatever the events, a code is redeemed at most once",
      check: ({ step }) => {
        const found = counterexample(step, (states) => states.filter((s, i) => s === "redeemed" && states[i - 1] !== "redeemed").length <= 1);
        if (found !== undefined) throw new Error(`With the events ${found}, a code that starts available is redeemed more than once.`);
      },
    },
    {
      name: "once cancelled, a code never changes again",
      check: ({ step }) => {
        const found = counterexample(step, (states) => {
          const first = states.indexOf("cancelled");
          return first < 0 || states.slice(first).every((s) => s === "cancelled");
        });
        if (found !== undefined) throw new Error(`With the events ${found}, a cancelled code becomes something else.`);
      },
    },
  ],
};
