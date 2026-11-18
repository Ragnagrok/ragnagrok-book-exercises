// espera: eslint @typescript-eslint/ban-ts-comment
// Section 20.6: the bluntest way out. A comment that tells the compiler not to report the next
// line. It accepts it; the linter doesn't.
export interface Card {
  code: string;
  balance: number;
}

export function balanceOf(code: string, cards: Card[]): number {
  // @ts-ignore
  return cards.find((card) => card.code === code).balance;
}
