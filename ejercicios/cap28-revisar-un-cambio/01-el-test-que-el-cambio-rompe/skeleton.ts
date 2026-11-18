/** Where a code is in its life. */
export type Code = "available" | "sold" | "redeemed" | "expired";

/** What can happen to a code. */
export type Event = "sale" | "redemption" | "expiry";

/** What the core decides has to be done. */
export type Command = { readonly kind: "notify"; readonly code: Code } | { readonly kind: "reject"; readonly event: Event };

/**
 * An example of `step(code, event)`: for that state and that event, the state it has to give
 * (`next`) and the commands it has to decide (`commands`).
 *
 * You don't write `step`: you write examples that say what it has to give, the way the core
 * of chapter 27 gives it.
 */
export interface Example {
  readonly code: Code;
  readonly event: Event;
  readonly next: Code;
  readonly commands: readonly Command[];
}

/** Your examples for `step`. */
export const examples: readonly Example[] = [
  // to do
];
