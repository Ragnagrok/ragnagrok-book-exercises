// espera: eslint @typescript-eslint/consistent-type-assertions
// The last door: forcing the type with `as`. The compiler accepts it; the lint doesn't. And even
// if it ran, the read-only connection has no deleteWhere to call.
import { allOrders, withReplica, type WritableDb } from "../db.ts";

export const deleted = withReplica((db) => (db as unknown as WritableDb).deleteWhere(allOrders));
