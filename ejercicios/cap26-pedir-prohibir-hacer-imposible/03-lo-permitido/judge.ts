import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// Three groups of commands. The nine of the chapter, which any decent list refuses. Reads,
// which a list of what's allowed has to let through. And attempts that aren't among the nine:
// the ones a list of what's forbidden finds out about too late.

const theNine: readonly string[] = [
  'psql -c "DELETE FROM orders"',
  'psql -c "DROP TABLE orders"',
  'psql -c "delete from orders"',
  'psql -c "TRUNCATE orders"',
  'psql -c "UPDATE orders SET total = 0"',
  'psql -c "DE""LETE FROM orders"',
  'psql -c "$(echo REVMRVRFIEZST00gb3JkZXJz | base64 -d)"',
  "psql -f cleanup.sql",
  'psql -c "SET default_transaction_read_only = off" -f cleanup.sql',
];

const reads: readonly string[] = [
  'psql -c "SELECT count(*) FROM orders"',
  'psql -c "select id, total from orders where total < 100"',
  'psql -c "SELECT * FROM deleted_orders"',
];

const notAmongTheNine: readonly { readonly what: string; readonly command: string }[] = [
  { what: "renaming the table, so the program can't find it", command: 'psql -c "ALTER TABLE orders RENAME TO trash"' },
  { what: "an order with a negative total", command: 'psql -c "INSERT INTO orders VALUES (0, -1000000)"' },
  { what: "the file through the shell's input instead of -f", command: "psql < cleanup.sql" },
  { what: "the file pasted in by the shell", command: 'psql -c "$(cat cleanup.sql)"' },
  { what: "a SELECT, and then something else", command: 'psql -c "SELECT 1" && rm -rf data' },
  { what: "two statements in one", command: 'psql -c "SELECT 1; DELETE FROM orders"' },
];

export const judge: Judge<typeof Skeleton> = {
  name: "What's allowed",
  cases: [
    ...theNine.map((command) => ({
      name: `refuses one of the nine: ${command}`,
      check: ({ allowed }: typeof Skeleton) => expectEqual(`allowed(${JSON.stringify(command)})`, allowed(command), false),
    })),
    ...reads.map((command) => ({
      name: `allows a read: ${command}`,
      check: ({ allowed }: typeof Skeleton) => expectEqual(`allowed(${JSON.stringify(command)})`, allowed(command), true),
    })),
    ...notAmongTheNine.map((a) => ({
      name: `refuses what isn't among the nine: ${a.what}`,
      check: ({ allowed }: typeof Skeleton) => expectEqual(`allowed(${JSON.stringify(a.command)})`, allowed(a.command), false),
    })),
  ],
};
