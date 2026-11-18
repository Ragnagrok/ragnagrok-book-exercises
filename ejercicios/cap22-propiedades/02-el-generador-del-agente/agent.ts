// What an agent answered when we asked it for properties of its own `applyDiscount`. It wrote
// the two properties well; the generator of discounts is this. It has a deliberate mistake:
// the exercise is finding it (see enunciado.md).

/**
 * The bounds of a generator of whole numbers: the judge builds it as `fc.integer(bounds)`,
 * which generates whole numbers from `min` to `max`, both included.
 */
export interface Bounds {
  readonly min: number;
  readonly max: number;
}

/** Discounts are percentages, so they go from 0 to 100. */
export const discounts: Bounds = {
  min: 0,
  max: 100,
};
