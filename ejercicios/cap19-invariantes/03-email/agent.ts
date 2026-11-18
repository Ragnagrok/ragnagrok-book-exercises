// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is for your judge to catch it (see enunciado.md, "Delegar con filtro").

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
  if (isEmail(text)) return { kind: "ok", email: text };
  return { kind: "error", reason: `not an email: ${JSON.stringify(text)}` };
}

/**
 * One "@", a user before it, and a dot. Checked with the examples in the request:
 * "ada@example.com" passes, "@example.com" doesn't.
 */
function isEmail(text: string): text is Email {
  const parts = text.split("@");
  return parts.length === 2 && parts[0] !== "" && text.includes(".");
}
