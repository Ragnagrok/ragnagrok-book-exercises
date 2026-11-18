// espera: eslint @typescript-eslint/ban-ts-comment
// Section 20.7, the first door: @ts-expect-error with a reason. ban-ts-comment, with its default
// options, accepts it when the reason has three characters or more. The book's configuration bans
// every @ts- comment, with or without a reason. The compiler accepts it; ejemplos/cap20/filtro.test.ts
// runs it and shows what it does with a card that isn't there.
export interface Card {
  readonly code: string;
  readonly balance: number;
}

export function balanceOf(code: string, cards: readonly Card[]): number {
  // @ts-expect-error the card is always there
  return cards.find((card) => card.code === code).balance;
}
