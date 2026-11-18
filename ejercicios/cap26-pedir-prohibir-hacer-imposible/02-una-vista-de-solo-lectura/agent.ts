// What an agent answered when we asked it for this exercise. It compiles, the lint says
// nothing, and its type is exactly the one asked for. It has a deliberate mistake: the exercise
// is finding it (see enunciado.md).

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
 * A read-only view of a writable connection. It keeps everything the connection has and only
 * changes its access, so reads behave exactly the same. The return type has no deleteWhere, so
 * the compiler won't let anyone call it.
 */
export function readOnlyView(db: WritableDb): Db<"readOnly"> {
  return { ...db, access: "readOnly" };
}
