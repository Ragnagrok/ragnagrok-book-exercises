import { sameValue, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge doesn't judge a `step`: it judges your examples. First, that they say the truth
// (the core before the change gives what they say). Then, that at least one of them tells the
// agent's refactor apart: the refactor gives something else. Both versions are copies of the
// files in ejemplos/cap28/cambios/refactor/, and ejemplos/cap28/revisar.test.ts checks that
// they behave the same on every state and event.

type Code = Skeleton.Code;
type Event = Skeleton.Event;
type Command = Skeleton.Command;
type Example = Skeleton.Example;

interface Decision {
  readonly next: Code;
  readonly commands: readonly Command[];
}

function rejected(code: Code, event: Event): Decision {
  return { next: code, commands: [{ kind: "reject", event }] };
}

/** The core before the change. */
export function bookStep(code: Code, event: Event): Decision {
  switch (code) {
    case "available":
      if (event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "sold":
      if (event === "redemption") return { next: "redeemed", commands: [{ kind: "notify", code: "redeemed" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "redeemed":
    case "expired":
      return rejected(code, event);
  }
}

const transitions: Record<Code, Partial<Record<Event, Code>>> = {
  available: { sale: "sold" },
  sold: { redemption: "redeemed" },
  redeemed: {},
  expired: {},
};

/** The core after the agent's refactor. */
export function agentStep(code: Code, event: Event): Decision {
  if (event === "expiry") return { next: "expired", commands: [] };
  const next = transitions[code][event];
  if (next === undefined) return rejected(code, event);
  return { next, commands: [{ kind: "notify", code: next }] };
}

function says(step: typeof bookStep, e: Example): boolean {
  return sameValue(step(e.code, e.event), { next: e.next, commands: e.commands });
}

function show(e: Example): string {
  const commands = e.commands.map((c) => (c.kind === "notify" ? `notify ${c.code}` : `reject ${c.event}`));
  return `${e.code} + ${e.event} -> ${e.next}, [${commands.join(", ")}]`;
}

export const judge: Judge<typeof Skeleton> = {
  name: "The test the change breaks",
  cases: [
    {
      name: "there is at least one example",
      check: ({ examples }) => {
        if (examples.length === 0) throw new Error("There are no examples yet.");
      },
    },
    {
      name: "every example says the truth about the core before the change",
      check: ({ examples }) => {
        for (const e of examples) {
          if (!says(bookStep, e)) {
            const truth = bookStep(e.code, e.event);
            throw new Error(`The example (${show(e)}) is wrong: before the change, the core gives ${show({ ...e, ...truth })}.`);
          }
        }
      },
    },
    {
      name: "some example catches the refactor that \"doesn't change behavior\"",
      check: ({ examples }) => {
        if (!examples.some((e) => says(bookStep, e) && !says(agentStep, e))) {
          throw new Error("The agent's refactor gives what every one of your examples says, so they would pass before and after the change.");
        }
      },
    },
  ],
};
