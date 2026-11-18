// What an agent answered when we asked it for `redeemAll`. It's exactly the src/card.ts of the
// diff in enunciado.md. It has a deliberate mistake: the exercise is finding it.

import { requires } from "rune";

export interface Card {
  readonly sold: boolean;
  /** What's left on the card, in cents. */
  readonly balance: number;
}

export const newCard: Card = { sold: false, balance: 0 };

/** Sells the card for `amount` cents. */
export function sell(card: Card, amount: number): Card {
  requires(!card.sold, "the card was already sold");
  requires(Number.isInteger(amount) && amount > 0, "the amount must be a whole number of cents, more than 0");
  return { sold: true, balance: amount };
}

/** Redeems `amount` cents of the card's balance. */
export function redeem(card: Card, amount: number): Card {
  requires(card.sold, "the card wasn't sold");
  requires(Number.isInteger(amount), "the amount must be a whole number of cents");
  requires(amount <= card.balance, "there isn't enough balance");
  return { sold: true, balance: card.balance - amount };
}

/** Redeems everything that's left on the card. */
export function redeemAll(card: Card): Card {
  return redeem(card, card.balance);
}
