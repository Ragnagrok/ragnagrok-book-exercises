/**
 * Splits `cents` in proportion to `weights` and returns one part per weight, in the same order.
 * `cents` is a whole number of cents, and it may be negative: a refund, a credit note.
 *
 * Law: the parts add up exactly to `cents`. No cent is created or lost.
 * No part is more than one cent away from its exact share, `cents * weight / total`.
 * The cents left over by rounding go to the first parts, one each.
 *
 * Precondition: `cents` is a safe integer; `weights` has at least one weight, and every
 * weight is a whole number greater than 0.
 */
export function allocate(cents: number, weights: readonly number[]): number[] {
  // to do
  return weights.map(() => 0);
}
