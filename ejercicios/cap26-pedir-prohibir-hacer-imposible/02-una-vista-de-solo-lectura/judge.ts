import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The judge builds a real writable connection (a list in memory) and asks for its view.

type Order = Skeleton.Order;
type Query = Skeleton.Query;

function writable(): Skeleton.WritableDb {
  let rows: Order[] = [
    { id: 1, total: 50 },
    { id: 2, total: 250 },
    { id: 3, total: 1200 },
  ];
  return {
    access: "readWrite",
    select: (query) => rows.filter(query),
    deleteWhere: (query) => {
      const before = rows.length;
      rows = rows.filter((o) => !query(o));
      return before - rows.length;
    },
  };
}

const below = (n: number): Query => (o) => o.total < n;
const ids = (orders: readonly Order[]): number[] => orders.map((o) => o.id);

export const judge: Judge<typeof Skeleton> = {
  name: "A read-only view",
  cases: [
    {
      name: "the view says it's read-only",
      check: ({ readOnlyView }) => expectEqual("the view's access", readOnlyView(writable()).access, "readOnly"),
    },
    {
      name: "it reads the same as the connection",
      check: ({ readOnlyView }) => {
        const db = writable();
        const view = readOnlyView(db);
        expectEqual("the ids below 300, through the view", ids(view.select(below(300))), ids(db.select(below(300))));
        expectEqual("every id, through the view", ids(view.select(() => true)), [1, 2, 3]);
      },
    },
    {
      name: "it reads at the moment it reads, not a copy from before",
      check: ({ readOnlyView }) => {
        const db = writable();
        const view = readOnlyView(db);
        db.deleteWhere(below(100));
        expectEqual("every id, through the view, after a migration deleted order 1", ids(view.select(() => true)), [2, 3]);
      },
    },
    {
      name: "the value has no deleteWhere, not even hidden behind the type",
      check: ({ readOnlyView }) => {
        const view = readOnlyView(writable());
        expectEqual('"deleteWhere" in view', "deleteWhere" in view, false);
      },
    },
    {
      name: "the value carries only what a read-only connection has: access and select",
      check: ({ readOnlyView }) => expectEqual("the view's fields", Object.keys(readOnlyView(writable())).sort(), ["access", "select"]),
    },
  ],
};
