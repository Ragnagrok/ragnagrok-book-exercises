// The open door of section 26.6: a type parameter that no field uses. TypeScript compares types
// by their shape, so if `A` doesn't show up anywhere, `PhantomDb<"readOnly">` and
// `PhantomDb<"readWrite">` are the same type. This file compiles, and that's the problem.
import type { Access, Order, Query } from "./db.ts";

export interface PhantomDb<A extends Access> {
  select(query: Query): readonly Order[];
  /** Only meant for read-write connections, but the type can't say so. */
  deleteWhere(query: Query): number;
}

/** It asks for a read-write connection... */
export function wipe(db: PhantomDb<"readWrite">): number {
  return db.deleteWhere(() => true);
}

/** ...and accepts a read-only one. */
export function wipeTheReplica(replica: PhantomDb<"readOnly">): number {
  return wipe(replica);
}
