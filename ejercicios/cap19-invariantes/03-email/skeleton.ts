/** A text that was checked to be an email. The only way to get one is `parseEmail`. */
export type Email = string & { readonly __brand: "Email" };

/** What reading an email gives: the email, or the reason why the text isn't one. */
export type ParsedEmail =
  | { readonly kind: "ok"; readonly email: Email }
  | { readonly kind: "error"; readonly reason: string };

/**
 * Reads an email from a text. The rule is deliberately simple: exactly one "@", something before
 * it, and after it a domain that has a dot somewhere other than its first character.
 * "ada@example.com" is an email; "@example.com", "ada@example" and "ada@.com" are not.
 * It has no precondition. Without `as`.
 */
export function parseEmail(text: string): ParsedEmail {
  // to do
  return { kind: "error", reason: `not done yet: ${text}` };
}
