import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** What `JSON.parse` gives for `body`, kept as `unknown`, which is what it really is. */
function fromWire(body: string): unknown {
  const value: unknown = JSON.parse(body);
  return value;
}

export const judge: Judge<typeof Skeleton> = {
  name: "Read a status",
  cases: [
    {
      name: "each of the three texts is its status",
      check: ({ parseStatus }) => {
        expectEqual('parseStatus("available")', parseStatus("available"), "available");
        expectEqual('parseStatus("sold")', parseStatus("sold"), "sold");
        expectEqual('parseStatus("expired")', parseStatus("expired"), "expired");
      },
    },
    {
      name: "a status that came through JSON.parse",
      check: ({ parseStatus }) => expectEqual("parseStatus(JSON.parse('\"sold\"'))", parseStatus(fromWire('"sold"')), "sold"),
    },
    {
      name: "another text isn't a status (the repo's \"lost\")",
      check: ({ parseStatus }) => {
        expectEqual('parseStatus("lost")', parseStatus("lost"), undefined);
        expectEqual('parseStatus("Sold")', parseStatus("Sold"), undefined);
        expectEqual('parseStatus("")', parseStatus(""), undefined);
      },
    },
    {
      name: "a number, a boolean, null or undefined aren't statuses",
      check: ({ parseStatus }) => {
        expectEqual("parseStatus(3)", parseStatus(3), undefined);
        expectEqual("parseStatus(true)", parseStatus(true), undefined);
        expectEqual("parseStatus(null)", parseStatus(null), undefined);
        expectEqual("parseStatus(undefined)", parseStatus(undefined), undefined);
      },
    },
    {
      name: "an object or a list that holds a status isn't a status",
      check: ({ parseStatus }) => {
        expectEqual("parseStatus(JSON.parse('[\"sold\"]'))", parseStatus(fromWire('["sold"]')), undefined);
        expectEqual("parseStatus(JSON.parse('{\"status\":\"sold\"}'))", parseStatus(fromWire('{"status":"sold"}')), undefined);
      },
    },
  ],
};
