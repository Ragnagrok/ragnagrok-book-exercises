/** Where a code is in its life. There's a fifth state now: a cancelled code. */
export type Code = "available" | "sold" | "redeemed" | "expired" | "cancelled";

/** What can happen to a code. There's a fourth event now: the code is cancelled. */
export type Event = "sale" | "redemption" | "expiry" | "cancellation";

/** What the core decides has to be done. The core doesn't do it: the shell does. */
export type Command = { readonly kind: "notify"; readonly code: Code } | { readonly kind: "reject"; readonly event: Event };

/** The new state, and what has to be done. */
export interface Decision {
  readonly next: Code;
  readonly commands: readonly Command[];
}

/**
 * The core: what happens to a code in state `code` when `event` happens.
 *
 *   - An available code that is sold becomes sold, and the sale is notified (notify "sold").
 *   - A sold code that is redeemed becomes redeemed, and that is notified (notify "redeemed").
 *   - An available or sold code that expires becomes expired. Nothing is notified.
 *   - An available or sold code that is cancelled becomes cancelled, and that is notified
 *     (notify "cancelled").
 *   - Anything else is rejected: the code stays as it was, and the only command is a reject of
 *     the event.
 *
 * It's pure: it doesn't read the clock, the database or anything else. Only its arguments.
 */
export function step(code: Code, event: Event): Decision {
  // to do
  return { next: code, commands: [] };
}
