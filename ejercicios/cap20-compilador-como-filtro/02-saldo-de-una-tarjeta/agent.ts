// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

/** A gift card: its code and its balance, in whole cents. */
export interface Card {
  readonly code: string;
  readonly balance: number;
}

/**
 * The balance of the card with that code.
 *
 * The first version (`cards.find(...).balance`) didn't compile: "Object is possibly
 * 'undefined'". `!` and `as` are forbidden by the linter, so this version falls back to 0,
 * which also makes the return type a plain number: callers don't have to handle undefined.
 * Compiles, lint is clean, and the example passes: balanceOf("A1", cards) is 2500.
 */
export function balanceOf(code: string, cards: readonly Card[]): number {
  return cards.find((card) => card.code === code)?.balance ?? 0;
}
