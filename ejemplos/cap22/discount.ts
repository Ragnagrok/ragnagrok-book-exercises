// The example of "QuickCheck vs. testing tradicional" (blog.ragnagrok.com), from its repo
// (github.com/Ragnagrok/quickcheck-vs-traditional-testing), with `readonly` added.

// #region discount
export interface CartItem {
  readonly price: number;
  readonly quantity: number;
}

/** The agent's function: the total of the cart, with a discount in percent. */
export function applyDiscount(items: readonly CartItem[], discountPct: number): number {
  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  return subtotal * (1 - discountPct / 100);
}
// #endregion
