// espera: eslint @typescript-eslint/no-non-null-assertion
// Section 20.7, the second door: a comment that switches a rule off for one line. With
// linterOptions.noInlineConfig, the book's configuration ignores those comments (ESLint warns that
// this one has no effect), so the rule still sees the `!`. The compiler accepts it;
// ejemplos/cap20/filtro.test.ts runs it and shows what it does with a card that isn't there.
export interface Card {
  readonly code: string;
  readonly balance: number;
}

export function balanceOf(code: string, cards: readonly Card[]): number {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return cards.find((card) => card.code === code)!.balance;
}
