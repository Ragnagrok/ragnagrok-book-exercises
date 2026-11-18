/** What a request to POST /submissions has to bring. */
export interface NewSubmission {
  readonly student: string;
  readonly exercise: string;
  readonly passed: boolean;
}

/** The value, or the reason why there isn't one (chapter 19). */
export type Parsed<T> = { readonly kind: "ok"; readonly value: T } | { readonly kind: "error"; readonly reason: string };

/**
 * Turns whatever came in the body of the request (already through JSON.parse, so it can be
 * anything) into a NewSubmission, or says why it isn't one.
 *
 * It's a submission when the value is an object (not null, not a list) with:
 *   - `student`: a text that isn't empty;
 *   - `exercise`: a text;
 *   - `passed`: true or false (the boolean, not the text "true").
 * Other fields can come along, and are left out: the result has exactly these three.
 *
 * Without `as` and without `any`.
 */
export function parseNewSubmission(value: unknown): Parsed<NewSubmission> {
  // to do
  return { kind: "error", reason: "to do" };
}
