/** An order: which card pays, and how much, in whole cents. */
export interface Order {
  readonly code: string;
  readonly cents: number;
}

/**
 * Reads an order from a value that came from outside the program (from `JSON.parse`).
 * The value is an order if it's an object with a `code` that is a non-empty text and a
 * `cents` that is a whole number greater than 0 and no bigger than `Number.MAX_SAFE_INTEGER`.
 * Other fields are ignored: the order that comes back has only `code` and `cents`.
 * Anything else describes `undefined`. It has no precondition. Without `as` and without `any`.
 */
export function parseOrder(value: unknown): Order | undefined {
  // to do
  return undefined;
}
