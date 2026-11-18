/**
 * The bounds of a generator of whole numbers: the judge builds it as `fc.integer(bounds)`,
 * which generates whole numbers from `min` to `max`, both included.
 */
export interface Bounds {
  readonly min: number;
  readonly max: number;
}

/**
 * The discounts, in percent, the judge generates to check the properties of
 * `applyDiscount(items, discountPct)`:
 *
 *   - the total is never negative;
 *   - the total is never more than the subtotal.
 */
export const discounts: Bounds = {
  // to do
  min: 0,
  max: 0,
};
