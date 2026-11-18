// espera: eslint @typescript-eslint/consistent-type-assertions
// Section 19.5: the brand stops anyone from writing an Email by hand, except with `as`.
// The compiler accepts the forgery; the book's linter doesn't.
type Email = string & { readonly __brand: "Email" };

export function sendWelcome(to: Email): string {
  return `welcome, ${to}`;
}

export const sent = sendWelcome("not an email" as Email);
