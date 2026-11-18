// espera: TS2339
// Deleting with the read-only connection: the method doesn't exist on its type.
import { allOrders, withReplica } from "../db.ts";

export const deleted = withReplica((db) => db.deleteWhere(allOrders));
