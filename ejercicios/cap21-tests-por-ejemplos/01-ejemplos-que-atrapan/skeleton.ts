/**
 * `tallestColumn(data)` describes the position of the largest datum: 0 for the first one,
 * 1 for the second, and so on. On a tie, the first of the largest. The data are temperatures,
 * so they can be negative.
 *
 * Precondition: there is at least one datum. With no data, it fails.
 *
 * You don't write `tallestColumn`: you write its examples. Each one says, for some data, what
 * `tallestColumn` has to give: a position, or "failure".
 */
export interface Example {
  readonly data: readonly number[];
  readonly expected: number | "failure";
}

/** Your examples for `tallestColumn`. */
export const examples: readonly Example[] = [
  // to do
];
