/** What a connection may do. */
export type Access = "readOnly" | "readWrite";

export interface Order {
  readonly id: number;
  readonly total: number;
}

/** A query isn't a text: it's a condition on an order. */
export type Query = (order: Order) => boolean;

/** What every connection can do: read. Its type says which access it has. */
export interface Db<A extends Access> {
  readonly access: A;
  select(query: Query): readonly Order[];
}

/** A connection that can also delete. */
export interface WritableDb extends Db<"readWrite"> {
  /** Deletes the orders the query matches, and says how many. */
  deleteWhere(query: Query): number;
}

/**
 * A read-only view of a writable connection, to hand to an agent. It reads exactly what `db`
 * reads, at the moment it reads (not a copy from before), and it has no way to delete: not in
 * its type, and not in the value either, so that nothing can be called even if someone gets
 * around the type.
 */
export function readOnlyView(db: WritableDb): Db<"readOnly"> {
  // to do
  return { access: "readOnly", select: () => db.select(() => false) };
}
