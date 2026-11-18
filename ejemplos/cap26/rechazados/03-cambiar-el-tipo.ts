// espera: TS2741
// Saying that the read-only connection is a writable one: the types don't match.
import { allOrders, withReplica, type WritableDb } from "../db.ts";

export const deleted = withReplica((db) => {
  const writable: WritableDb = db;
  return writable.deleteWhere(allOrders);
});
