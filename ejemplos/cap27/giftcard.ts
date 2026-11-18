// Chapter 27's core: the lifecycle of a gift card code, ported from the Rust of
// github.com/Ragnagrok/first-the-filter-then-the-generator (core/src/lib.rs).
// It imports nothing: no database, no clock, no network. An event in, decisions out.

// #region types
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
// #endregion

// #region step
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
// #endregion

// #region mutant
/** A mutant: the same core, except that a redeemed code can be sold again. */
export function mutantStep(code: Code, event: Event): Decision {
  if (code === "redeemed" && event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
  return step(code, event);
}
// #endregion
