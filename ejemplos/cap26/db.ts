// The third step of github.com/Ragnagrok/ask-forbid-make-it-impossible (3-impossible/), ported
// from Haskell to TypeScript. A connection says in its type what it may do. The read-only one
// doesn't just hide its delete: it doesn't have one, not even when the program runs.
//
// The "database" is a list in memory. What matters here is which programs compile, not how the
// rows are stored.

/** What a connection may do. */
export type Access = "readOnly" | "readWrite";

export interface Order {
  readonly id: number;
  readonly total: number;
}

/** A query isn't a text: it's a condition on an order. There's no string to hide a DELETE in. */
export type Query = (order: Order) => boolean;

export const allOrders: Query = () => true;

export function totalBelow(n: number): Query {
  return (order) => order.total < n;
}

/** What every connection can do: read. Its type says which access it has. */
export interface Db<A extends Access> {
  readonly access: A;
  select(query: Query): readonly Order[];
}

/** A connection that can also delete. Only a reviewed migration gets one. */
export interface WritableDb extends Db<"readWrite"> {
  /** Deletes the orders the query matches, and says how many. */
  deleteWhere(query: Query): number;
}

const seed: readonly Order[] = [
  { id: 1, total: 50 },
  { id: 2, total: 250 },
  { id: 3, total: 1200 },
];

/** What the agent gets: a connection that can only read. */
export function withReplica<T>(work: (db: Db<"readOnly">) => T): T {
  const rows = [...seed];
  return work({ access: "readOnly", select: (query) => rows.filter(query) });
}

/**
 * What a reviewed migration gets: a connection that can delete. In the repo this lives in a
 * module the agent's code can't import; TypeScript has no such thing, so that boundary is drawn
 * by hand (chapter 26).
 */
export function withPrimary<T>(work: (db: WritableDb) => T): T {
  let rows = [...seed];
  return work({
    access: "readWrite",
    select: (query) => rows.filter(query),
    deleteWhere: (query) => {
      const before = rows.length;
      rows = rows.filter((o) => !query(o));
      return before - rows.length;
    },
  });
}
