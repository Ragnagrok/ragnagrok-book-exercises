// Chapter 27's shell: it reads a code from the database, asks the core, and carries out the
// decision. Ported from shell/src/lib.rs of github.com/Ragnagrok/first-the-filter-then-the-generator,
// with a table in memory instead of SQLite. Deciding and doing are two separate calls on
// purpose, so that a test can interleave two branches step by step instead of relying on timing.

import { Failure } from "rune";
import { step, type Code, type Decision, type Event } from "./giftcard.ts";

// #region table
/** A row of the codes table. `redeemedBy` is the branch that redeemed it, if any. */
export interface Row {
  readonly status: Code;
  readonly redeemedBy: string | undefined;
}

/** A table in memory, standing in for the database. Several branches share the same one. */
export class Table {
  private readonly rows = new Map<string, Row>();
  /** The gifts handed over: one entry per gift, with the branch that handed it over. */
  readonly handovers: string[] = [];

  insert(id: string, status: Code): void {
    this.rows.set(id, { status, redeemedBy: undefined });
  }

  read(id: string): Row {
    const row = this.rows.get(id);
    if (row === undefined) throw new Failure(`there is no code ${id}`);
    return row;
  }

  /** Writes `row` over the code `id` only if `where` holds for the row as it is now. Says how many rows changed. */
  update(id: string, row: Row, where: (now: Row) => boolean): number {
    if (!where(this.read(id))) return 0;
    this.rows.set(id, row);
    return 1;
  }
}
// #endregion

// #region decide
/** What the core decided, and what it decided from. */
export interface Pending extends Decision {
  readonly id: string;
  readonly from: Code;
}

/** Reads the world and asks the core. Nothing is written yet. */
export function decide(table: Table, id: string, event: Event): Pending {
  const from = table.read(id).status;
  return { id, from, ...step(from, event) };
}
// #endregion

// #region commit
/** How the shell writes the core's decision back. */
export type Write = "naive" | "conditional";

/** Carries the decision out. Says whether a gift was handed over. */
export function commit(table: Table, d: Pending, branch: string, write: Write): boolean {
  if (d.next === d.from) return false; // the core rejected the event: nothing to do
  const row: Row = { status: d.next, redeemedBy: d.next === "redeemed" ? branch : undefined };
  const changed =
    write === "naive"
      ? table.update(d.id, row, () => true) // whatever the row is now
      : table.update(d.id, row, (now) => now.status === d.from && now.redeemedBy === undefined);
  if (changed === 0) return false; // somebody else got there first
  const gift = d.commands.some((c) => c.kind === "notify" && c.code === "redeemed");
  if (gift) table.handovers.push(branch);
  return gift;
}
// #endregion

// #region two-branches
/** Two branches redeem the same code at the same time: both read, then both write. */
export function twoBranches(write: Write): number {
  const table = new Table();
  table.insert("GC-1", "sold");
  const north = decide(table, "GC-1", "redemption"); // north reads: sold
  const south = decide(table, "GC-1", "redemption"); // south reads: sold
  commit(table, north, "north", write);
  commit(table, south, "south", write);
  return table.handovers.length;
}
// #endregion
