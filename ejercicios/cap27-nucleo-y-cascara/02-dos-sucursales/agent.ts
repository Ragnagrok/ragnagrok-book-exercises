// What an agent wrote when we asked it for the shell's `commit`. It has a deliberate mistake:
// the exercise is finding it (see enunciado.md).

// ----- The core (chapter 27). Don't touch it. -----------------------------------------------

export type Code = "available" | "sold" | "redeemed" | "expired";
export type Event = "sale" | "redemption" | "expiry";
export type Command = { readonly kind: "notify"; readonly code: Code } | { readonly kind: "reject"; readonly event: Event };

export interface Decision {
  readonly next: Code;
  readonly commands: readonly Command[];
}

export function step(code: Code, event: Event): Decision {
  switch (code) {
    case "available":
      if (event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return { next: code, commands: [{ kind: "reject", event }] };
    case "sold":
      if (event === "redemption") return { next: "redeemed", commands: [{ kind: "notify", code: "redeemed" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return { next: code, commands: [{ kind: "reject", event }] };
    case "redeemed":
    case "expired":
      return { next: code, commands: [{ kind: "reject", event }] };
  }
}

// ----- The shell. -----------------------------------------------------------------------------

/** A row of the codes table. `redeemedBy` is the branch that redeemed the code, if any. */
export interface Row {
  readonly status: Code;
  readonly redeemedBy: string | undefined;
}

/** The database, as the shell sees it. Several branches share the same one. */
export interface Store {
  /** The row of code `id` as it is now. */
  read(id: string): Row;
  /** Writes `row` over code `id` only if `where` holds for the row as it is now. Says how many rows changed: 1 or 0. */
  update(id: string, row: Row, where: (now: Row) => boolean): number;
  /** Hands the gift of code `id` over to the customer, at `branch`. */
  handOver(id: string, branch: string): void;
}

/** What the core decided, and what it decided from. */
export interface Pending extends Decision {
  readonly id: string;
  readonly from: Code;
}

/** Reads the world and asks the core. Nothing is written yet. */
export function decide(store: Store, id: string, event: Event): Pending {
  const from = store.read(id).status;
  return { id, from, ...step(from, event) };
}

/**
 * Carries out the decision `d`, taken at `branch`: writes the new state and, if the core said
 * to notify a redemption, hands the gift over. Says whether it handed a gift over.
 *
 * Between `decide` and `commit`, another branch may have written the same code.
 */
export function commit(store: Store, d: Pending, branch: string): boolean {
  if (d.next === d.from) return false; // the core rejected the event: nothing to do
  const row: Row = { status: d.next, redeemedBy: d.next === "redeemed" ? branch : undefined };
  // The core already checked the state, so there's no need to check it again here.
  store.update(d.id, row, () => true);
  const gift = d.commands.some((c) => c.kind === "notify" && c.code === "redeemed");
  if (gift) store.handOver(d.id, branch);
  return gift;
}
