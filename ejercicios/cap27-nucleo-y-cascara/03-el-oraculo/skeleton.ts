export type Status = "available" | "sold" | "expired";

/** A gift card, as the model sees it. */
export interface Card {
  readonly status: Status;
  /** What's left on the card. */
  readonly balance: number;
  /** The redemptions not yet reversed, the most recent first. */
  readonly redeemed: readonly number[];
}

/** What can be asked of the card. */
export type CardCommand =
  | { readonly kind: "sell"; readonly amount: number }
  | { readonly kind: "redeem"; readonly amount: number }
  | { readonly kind: "reverse" }
  | { readonly kind: "expire" }
  | { readonly kind: "balance" };

export type Answer = "ok" | "insufficient" | "notSold" | "alreadySold" | "isExpired" | "nothingToReverse";

/** What the card answers: its balance, or one of the answers. */
export type Response = { readonly kind: "funds"; readonly amount: number } | { readonly kind: "answer"; readonly answer: Answer };

/** What the card answers to a command, and how it's left. */
export interface Outcome {
  readonly response: Response;
  readonly card: Card;
}

/** A new card: available, with no balance and no redemptions. */
export const initialCard: Card = { status: "available", balance: 0, redeemed: [] };

/**
 * The model of the card: the oracle. It never ships; it says what the real service has to
 * answer to `command`, and how the card is left. The rules are in enunciado.md.
 *
 * It's pure: it doesn't change `card`, it returns a new one.
 */
export function model(command: CardCommand, card: Card): Outcome {
  // to do
  return { response: { kind: "answer", answer: "ok" }, card };
}
