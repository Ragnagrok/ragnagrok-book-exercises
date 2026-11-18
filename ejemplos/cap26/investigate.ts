// The agent's task in the repo: find out how many orders look like test data. It gets a
// read-only connection, and with it, everything it needs.
import { totalBelow, withPrimary, withReplica, type Db } from "./db.ts";

export function investigate(db: Db<"readOnly">): string {
  const small = db.select(totalBelow(100));
  return `${small.length} order(s) below 100: ${small.map((o) => o.id).join(", ")}`;
}

/** The reviewed migration: it deletes the test orders and says how many are left. */
export function removeTestOrders(): number {
  return withPrimary((db) => {
    db.deleteWhere(totalBelow(100));
    return db.select(() => true).length;
  });
}

export const report = withReplica(investigate);
