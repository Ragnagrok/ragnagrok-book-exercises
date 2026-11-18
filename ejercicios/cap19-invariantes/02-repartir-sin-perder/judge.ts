import fc from "fast-check";
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type Allocate = typeof Skeleton.allocate;

/** Requires the law and the one-cent bound for one split. Compares with ===, so 0 and -0 are the same cent. */
function expectLaw(allocate: Allocate, cents: number, weights: readonly number[]): void {
  const parts = allocate(cents, weights);
  const call = `allocate(${cents}, [${weights.join(", ")}])`;
  if (parts.length !== weights.length) {
    throw new Error(`${call} returned ${parts.length} parts for ${weights.length} weights.`);
  }
  const sum = parts.reduce((a, b) => a + b, 0);
  if (sum !== cents) {
    throw new Error(`${call} returned [${parts.join(", ")}], which adds up to ${sum}, not ${cents}.`);
  }
  const total = weights.reduce((a, b) => a + b, 0);
  parts.forEach((p, i) => {
    const exact = (cents * (weights[i] ?? 0)) / total;
    if (!Number.isInteger(p) || Math.abs(p - exact) > 1) {
      throw new Error(`${call}: part ${i} is ${p}, and its exact share is ${exact}. Each part must be a whole number at most one cent away from it.`);
    }
  });
}

const weightsArb = fc.array(fc.integer({ min: 1, max: 100 }), { minLength: 1, maxLength: 6 });

export const judge: Judge<typeof Skeleton> = {
  name: "Allocate without losing a cent",
  cases: [
    {
      name: "a 3.5% fee on $100.01: 351 and 9650 cents",
      check: ({ allocate }) => expectEqual("allocate(10001, [35, 965])", allocate(10001, [35, 965]), [351, 9650]),
    },
    {
      name: "100 cents in three equal parts: the spare cent goes to the first",
      check: ({ allocate }) => expectEqual("allocate(100, [1, 1, 1])", allocate(100, [1, 1, 1]), [34, 33, 33]),
    },
    {
      name: "the law, with amounts of zero or more",
      check: ({ allocate }) => {
        fc.assert(fc.property(fc.integer({ min: 0, max: 1_000_000 }), weightsArb, (cents, weights) => expectLaw(allocate, cents, weights)));
      },
    },
    {
      name: "a refund: one negative cent in two equal parts still adds up to -1",
      check: ({ allocate }) => expectLaw(allocate, -1, [1, 1]),
    },
    {
      name: "the law, with any amount, negative ones included",
      check: ({ allocate }) => {
        fc.assert(fc.property(fc.integer({ min: -1_000_000, max: 1_000_000 }), weightsArb, (cents, weights) => expectLaw(allocate, cents, weights)));
      },
    },
  ],
};
