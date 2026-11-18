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

/** The core: what happens to a code in state `code` when `event` happens. */
export function step(code: Code, event: Event): Decision {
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

/** Nothing changes, and the event is rejected. */
function rejected(code: Code, event: Event): Decision {
  return { next: code, commands: [{ kind: "reject", event }] };
}
