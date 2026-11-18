import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type ParseOrder = typeof Skeleton.parseOrder;

/** Parses `body` the way the program would: JSON.parse, kept as `unknown`. */
function read(parseOrder: ParseOrder, body: string): ReturnType<ParseOrder> {
  const value: unknown = JSON.parse(body);
  return parseOrder(value);
}

function expectOrder(parseOrder: ParseOrder, body: string, expected: Skeleton.Order): void {
  expectEqual(`parseOrder(JSON.parse(${JSON.stringify(body)}))`, read(parseOrder, body), expected);
}

function expectNoOrder(parseOrder: ParseOrder, body: string): void {
  const r = read(parseOrder, body);
  if (r !== undefined) {
    // String() and not JSON.stringify, which would show Infinity as null.
    throw new Error(`parseOrder(JSON.parse(${JSON.stringify(body)})): expected undefined, but got { code: ${JSON.stringify(r.code)}, cents: ${String(r.cents)} }.`);
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "An order from outside",
  cases: [
    { name: "the request's example", check: ({ parseOrder }) => expectOrder(parseOrder, '{"code":"A1","cents":1500}', { code: "A1", cents: 1500 }) },
    {
      name: "other fields are left out",
      check: ({ parseOrder }) => expectOrder(parseOrder, '{"code":"A1","cents":1,"note":"gift"}', { code: "A1", cents: 1 }),
    },
    {
      name: "not an object: a text, a number, null, a list",
      check: ({ parseOrder }) => {
        for (const body of ['"A1"', "1500", "null", '["A1", 1500]']) expectNoOrder(parseOrder, body);
      },
    },
    {
      name: "a missing field, or a field of another type",
      check: ({ parseOrder }) => {
        for (const body of ['{"code":"A1"}', '{"cents":1500}', '{"code":1,"cents":1500}', '{"code":"A1","cents":"1500"}']) expectNoOrder(parseOrder, body);
      },
    },
    { name: "an empty code", check: ({ parseOrder }) => expectNoOrder(parseOrder, '{"code":"","cents":1500}') },
    { name: "an amount with decimals isn't whole cents", check: ({ parseOrder }) => expectNoOrder(parseOrder, '{"code":"A1","cents":15.5}') },
    {
      name: "an amount of zero or less isn't an order",
      check: ({ parseOrder }) => {
        expectNoOrder(parseOrder, '{"code":"A1","cents":0}');
        expectNoOrder(parseOrder, '{"code":"A1","cents":-1500}');
      },
    },
    {
      name: "1e999 in JSON is Infinity, and that isn't an amount either",
      check: ({ parseOrder }) => expectNoOrder(parseOrder, '{"code":"A1","cents":1e999}'),
    },
    { name: "an amount past 2^53 isn't exact", check: ({ parseOrder }) => expectNoOrder(parseOrder, '{"code":"A1","cents":9007199254740993}') },
  ],
};
