// espera: eslint @typescript-eslint/no-non-null-assertion
// Section 20.4, mistake 2 and its one-character way out: "!", "I promise it's there".
// Under strict the compiler accepts it. The book's linter doesn't.
// From github.com/Ragnagrok/a-filter-you-cant-turn-off, cases/2-absent-value/escape.ts.
export interface Card {
  code: string;
  balance: number;
}

export function balanceOf(code: string, cards: Card[]): number {
  return cards.find((card) => card.code === code)!.balance;
}
