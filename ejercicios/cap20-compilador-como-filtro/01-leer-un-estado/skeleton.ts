/** The status of a gift card. */
export type Status = "available" | "sold" | "expired";

/**
 * Reads a status from a value that came from outside the program, for example from
 * `JSON.parse`. If the value is one of the three texts, it describes that status; anything
 * else (another text, a number, `null`, an object, a list) describes `undefined`.
 * It has no precondition. Without `as` and without `any`: the book's linter won't accept them.
 */
export function parseStatus(value: unknown): Status | undefined {
  // to do
  return undefined;
}
