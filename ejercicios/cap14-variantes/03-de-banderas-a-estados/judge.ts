// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The old record has 2 x 2 x 2 = 8 shapes. This judge has one case per shape: it's not a
// sample, it's the whole space (up to the socket number and the kind of error).
export const judge: Judge<typeof Skeleton> = {
  name: "From flags to states",
  cases: [
    {
      name: "not connected, nothing else: disconnected",
      check: ({ fromFlags }) => expectEqual("fromFlags({ isConnected: false })", fromFlags({ isConnected: false }), { kind: "disconnected" }),
    },
    {
      name: "not connected, with an error: failed",
      check: ({ fromFlags }) =>
        expectEqual("fromFlags({ isConnected: false, lastError: \"refused\" })", fromFlags({ isConnected: false, lastError: "refused" }), { kind: "failed", error: "refused" }),
    },
    {
      name: "connected with a socket: connected",
      check: ({ fromFlags }) =>
        expectEqual("fromFlags({ isConnected: true, socket: 7 })", fromFlags({ isConnected: true, socket: 7 }), { kind: "connected", socket: 7 }),
    },
    {
      name: "connected without a socket: illegal",
      check: ({ fromFlags }) => expectEqual("fromFlags({ isConnected: true })", fromFlags({ isConnected: true }), undefined),
    },
    {
      name: "connected and with an error at the same time: illegal",
      check: ({ fromFlags }) =>
        expectEqual(
          "fromFlags({ isConnected: true, socket: 7, lastError: \"timeout\" })",
          fromFlags({ isConnected: true, socket: 7, lastError: "timeout" }),
          undefined,
        ),
    },
    {
      name: "connected, no socket, with an error: illegal",
      check: ({ fromFlags }) => expectEqual("fromFlags({ isConnected: true, lastError: \"timeout\" })", fromFlags({ isConnected: true, lastError: "timeout" }), undefined),
    },
    {
      name: "not connected but with a live socket: illegal",
      check: ({ fromFlags }) => expectEqual("fromFlags({ isConnected: false, socket: 7 })", fromFlags({ isConnected: false, socket: 7 }), undefined),
    },
    {
      name: "not connected, with a socket and an error: illegal",
      check: ({ fromFlags }) =>
        expectEqual("fromFlags({ isConnected: false, socket: 7, lastError: \"refused\" })", fromFlags({ isConnected: false, socket: 7, lastError: "refused" }), undefined),
    },
  ],
};
