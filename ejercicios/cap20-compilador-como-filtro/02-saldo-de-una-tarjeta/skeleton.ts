/** A gift card: its code and its balance, in whole cents. */
export interface Card {
  readonly code: string;
  readonly balance: number;
}

/**
 * The balance of the card with that code, or `undefined` if no card has that code.
 * A card that exists and has nothing left has a balance of 0: that's not the same as a card
 * that doesn't exist. Precondition: no two cards share a code.
 */
export function balanceOf(code: string, cards: readonly Card[]): number | undefined {
  // to do
  return undefined;
}
