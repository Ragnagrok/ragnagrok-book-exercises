// espera: eslint @typescript-eslint/ban-ts-comment
// Section 20.6: @ts-expect-error is the polite version of @ts-ignore. The linter rejects it too,
// and in this book it would reject it with a description as well (section 20.7, 08-con-motivo.ts).
export interface Card {
  code: string;
  balance: number;
}

export function balanceOf(code: string, cards: Card[]): number {
  // @ts-expect-error
  return cards.find((card) => card.code === code).balance;
}
