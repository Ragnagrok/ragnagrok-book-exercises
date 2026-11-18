import type { Color } from "rune";

/**
 * Reads a color from a text. The text is a color only if it is exactly "red", "blue", "green"
 * or "black": with capitals, with spaces around it or with any other word, it isn't one, and
 * the function describes `undefined`. It has no precondition.
 *
 * Without `as`: the book's linter won't accept it.
 */
export function parseColor(text: string): Color | undefined {
  // to do
  return undefined;
}
