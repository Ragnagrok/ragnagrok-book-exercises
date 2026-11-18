/** Where a code is in its life. */
export type Code = "available" | "sold" | "redeemed" | "expired";

/** What can happen to a code. */
export type Event = "sale" | "redemption" | "expiry";

/** What the core decides has to be done. The core doesn't do it: the shell does. */
export type Command = { readonly kind: "notify"; readonly code: Code } | { readonly kind: "reject"; readonly event: Event };

/** The new state, and what has to be done. */
export interface Decision {
  readonly next: Code;
  readonly commands: readonly Command[];
}

/** The transitions that notify: from each state, the events that move it and where to. */
const transitions: Record<Code, Partial<Record<Event, Code>>> = {
  available: { sale: "sold" },
  sold: { redemption: "redeemed" },
  redeemed: {},
  expired: {},
};

/** The core: what happens to a code in state `code` when `event` happens. */
export function step(code: Code, event: Event): Decision {
  if (event === "expiry") return { next: "expired", commands: [] };
  const next = transitions[code][event];
  if (next === undefined) return rejected(code, event);
  return { next, commands: [{ kind: "notify", code: next }] };
}

/** Nothing changes, and the event is rejected. */
function rejected(code: Code, event: Event): Decision {
  return { next: code, commands: [{ kind: "reject", event }] };
}
