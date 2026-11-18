/**
 * Whether the agent may run this terminal command against the database. It's a list of what's
 * allowed, not of what's forbidden: the only command allowed is a single SELECT through
 * `psql -c "..."`, and anything else is refused, including what nobody has thought of yet.
 *
 * Allowed: `psql -c "SELECT count(*) FROM orders"`, `psql -c "select id from orders where total < 100"`.
 * Refused: everything that isn't exactly one SELECT inside the quotes, with nothing after them;
 * and, inside the quotes, any `;`, `$`, backtick, backslash or extra quote.
 */
export function allowed(command: string): boolean {
  // to do
  return false;
}
