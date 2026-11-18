/** What a diff changes in one file: the lines it adds and the lines it removes, without the + or -. */
export interface FileChange {
  /** The file's path in the repository, like "src/card.ts" or "core/giftcard.ts". */
  readonly path: string;
  readonly added: readonly string[];
  readonly removed: readonly string[];
}

/**
 * The reasons why a change needs a person to look at it before it goes in:
 *
 *   - "test-changed": in some test file (its path ends in ".test.ts"), the change removes at
 *     least one line. Adding tests needs nobody's permission; changing or removing one does.
 *   - "check-changed": in some file, the change removes at least one line that contains
 *     "requires(". A precondition was deleted, weakened or rewritten.
 *   - "hole-opened": in some file, the change adds a line that contains "eslint-disable",
 *     "@ts-ignore", "@ts-expect-error", ": any", "as any" or "<any>".
 *   - "core-touched": the change touches a file whose path starts with "core/", where the
 *     pieces that decide live.
 */
export type Flag = "test-changed" | "check-changed" | "hole-opened" | "core-touched";

/** The flags a change raises, each one once. The order doesn't matter. */
export function review(changes: readonly FileChange[]): Flag[] {
  // to do
  return [];
}
