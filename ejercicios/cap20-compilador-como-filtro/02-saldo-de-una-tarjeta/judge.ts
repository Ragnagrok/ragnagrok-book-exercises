import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

const cards = [
  { code: "A1", balance: 2500 },
  { code: "B2", balance: 0 },
  { code: "C3", balance: 999 },
];

export const judge: Judge<typeof Skeleton> = {
  name: "The balance of a card",
  cases: [
    { name: "the request's example: A1 has 2500", check: ({ balanceOf }) => expectEqual('balanceOf("A1", cards)', balanceOf("A1", cards), 2500) },
    { name: "the last card of the list is found too", check: ({ balanceOf }) => expectEqual('balanceOf("C3", cards)', balanceOf("C3", cards), 999) },
    { name: "a card with nothing left has a balance of 0", check: ({ balanceOf }) => expectEqual('balanceOf("B2", cards)', balanceOf("B2", cards), 0) },
    {
      name: "a code no card has: there's no balance, not a balance of 0",
      check: ({ balanceOf }) => expectEqual('balanceOf("Z9", cards)', balanceOf("Z9", cards), undefined),
    },
    { name: "with no cards at all, there's no balance", check: ({ balanceOf }) => expectEqual('balanceOf("A1", [])', balanceOf("A1", []), undefined) },
  ],
};
