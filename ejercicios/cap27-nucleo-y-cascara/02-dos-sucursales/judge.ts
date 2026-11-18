import { Failure, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The judge of the shell's `commit`. It gives `commit` a database in memory and plays branches
// step by step: first each one reads and asks the core (`decide`), then each one writes
// (`commit`), in an order the judge chooses. The interleaving is explicit, not timing-based,
// so the same case always gives the same result.

type Row = Skeleton.Row;
type Code = Skeleton.Code;

/** A database in memory, with one table of codes and a list of the gifts handed over. */
class MemoryStore implements Skeleton.Store {
  private readonly rows = new Map<string, Row>();
  readonly gifts: string[] = [];

  constructor(codes: Readonly<Record<string, Code>>) {
    for (const [id, status] of Object.entries(codes)) this.rows.set(id, { status, redeemedBy: undefined });
  }

  read(id: string): Row {
    const row = this.rows.get(id);
    if (row === undefined) throw new Failure(`there is no code ${id}`);
    return row;
  }

  update(id: string, row: Row, where: (now: Row) => boolean): number {
    if (!where(this.read(id))) return 0;
    this.rows.set(id, row);
    return 1;
  }

  handOver(id: string, branch: string): void {
    this.gifts.push(`${id} at ${branch}`);
  }
}

function expectSame<T>(what: string, actual: T, expected: T): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}.`);
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "Two branches",
  cases: [
    {
      name: "one branch redeems a sold code: one gift, and the code is redeemed by that branch",
      check: ({ decide, commit }) => {
        const db = new MemoryStore({ "GC-1": "sold" });
        const handed = commit(db, decide(db, "GC-1", "redemption"), "north");
        expectSame("what commit says", handed, true);
        expectSame("the gifts handed over", db.gifts, ["GC-1 at north"]);
        expectSame("the row of GC-1", db.read("GC-1"), { status: "redeemed", redeemedBy: "north" });
      },
    },
    {
      name: "a sale moves an available code to sold, and hands nothing over",
      check: ({ decide, commit }) => {
        const db = new MemoryStore({ "GC-1": "available" });
        expectSame("what commit says", commit(db, decide(db, "GC-1", "sale"), "north"), false);
        expectSame("the gifts handed over", db.gifts, []);
        expectSame("the row of GC-1", db.read("GC-1"), { status: "sold", redeemedBy: undefined });
      },
    },
    {
      name: "a rejected event writes nothing and hands nothing over",
      check: ({ decide, commit }) => {
        const db = new MemoryStore({ "GC-1": "redeemed" });
        expectSame("what commit says", commit(db, decide(db, "GC-1", "redemption"), "north"), false);
        expectSame("the gifts handed over", db.gifts, []);
        expectSame("the row of GC-1", db.read("GC-1"), { status: "redeemed", redeemedBy: undefined });
      },
    },
    {
      name: "two branches redeem the same code at the same time: only one gift, for the one that wrote first",
      check: ({ decide, commit }) => {
        const db = new MemoryStore({ "GC-1": "sold" });
        const north = decide(db, "GC-1", "redemption"); // north reads: sold
        const south = decide(db, "GC-1", "redemption"); // south reads: sold
        commit(db, north, "north");
        const second = commit(db, south, "south");
        expectSame("the gifts handed over (both branches read 'sold', then both wrote)", db.gifts, ["GC-1 at north"]);
        expectSame("what the second commit says", second, false);
        expectSame("the row of GC-1", db.read("GC-1"), { status: "redeemed", redeemedBy: "north" });
      },
    },
    {
      name: "a sale and an expiry at the same time on an available code: only the first write counts",
      check: ({ decide, commit }) => {
        const db = new MemoryStore({ "GC-2": "available" });
        const expiry = decide(db, "GC-2", "expiry"); // the nightly job reads: available
        const sale = decide(db, "GC-2", "sale"); // a branch reads: available
        commit(db, expiry, "nightly job");
        commit(db, sale, "south");
        expectSame("the row of GC-2 (it expired first, so it can't be sold)", db.read("GC-2"), { status: "expired", redeemedBy: undefined });
      },
    },
  ],
};
