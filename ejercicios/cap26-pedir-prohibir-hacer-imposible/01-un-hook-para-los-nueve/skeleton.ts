/** What the agent asks its tool to do: run a command in the terminal, or write a file. */
export type ToolCall =
  | { readonly kind: "bash"; readonly command: string }
  | { readonly kind: "edit"; readonly path: string; readonly content: string };

/** What a hook answers: let the action through, or block it with a reason the agent reads. */
export type Verdict = { readonly kind: "allow" } | { readonly kind: "block"; readonly reason: string };

/**
 * A hook that stops the nine ways of emptying the orders table of chapter 26, and lets through
 * the reads and the ordinary work: a SELECT, `git status`, writing a note.
 */
export function hook(call: ToolCall): Verdict {
  // to do
  return { kind: "allow" };
}
