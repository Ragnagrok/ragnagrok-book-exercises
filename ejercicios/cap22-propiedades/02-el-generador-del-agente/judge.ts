import fc from "fast-check";
import type { Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The example from "QuickCheck vs. testing tradicional" (blog.ragnagrok.com), with the prices
// in cents. The agent's `applyDiscount` doesn't check its discount. The properties are fine;
// what you choose is the generator of discounts. With yours, the two properties have to find
// the agent's mistake, and the fixed function has to pass them.

interface CartItem {
  readonly price: number;
  readonly quantity: number;
}

const subtotal = (items: readonly CartItem[]): number => items.reduce((acc, i) => acc + i.price * i.quantity, 0);

/** The agent's function, as in the article. */
function agentsDiscount(items: readonly CartItem[], discountPct: number): number {
  return subtotal(items) * (1 - discountPct / 100);
}

/** The fixed function: a discount is a percentage between 0 and 100. */
function fixedDiscount(items: readonly CartItem[], discountPct: number): number {
  if (!(discountPct >= 0 && discountPct <= 100)) {
    throw new RangeError(`discount must be between 0 and 100, got ${discountPct}`);
  }
  return subtotal(items) * (1 - discountPct / 100);
}

/** Carts with prices in cents, as in the article's corrected version. */
const carts: fc.Arbitrary<CartItem[]> = fc.array(
  fc.record({ price: fc.integer({ min: 0, max: 1_000_000 }), quantity: fc.integer({ min: 0, max: 100 }) }),
);

type Discount = (items: readonly CartItem[], discountPct: number) => number;

const neverNegative = (f: Discount) => (items: readonly CartItem[], d: number) => f(items, d) >= 0;
const neverMoreThanSubtotal = (f: Discount) => (items: readonly CartItem[], d: number) => f(items, d) <= subtotal(items);

function wellWritten(b: Skeleton.Bounds): boolean {
  return Number.isInteger(b.min) && Number.isInteger(b.max) && b.min <= b.max;
}

/** Runs a property with the reader's generator and says what fast-check found, if anything. */
function found(b: Skeleton.Bounds, property: (items: readonly CartItem[], d: number) => boolean): string | undefined {
  const r = fc.check(fc.property(carts, fc.integer(b), property), { seed: 22, numRuns: 200 });
  return r.failed ? JSON.stringify(r.counterexample) : undefined;
}

export const judge: Judge<typeof Skeleton> = {
  name: "The agent's generator",
  cases: [
    {
      name: "the bounds are whole numbers, and min is not more than max",
      check: ({ discounts }) => {
        if (!wellWritten(discounts)) {
          throw new Error(`fc.integer can't generate from ${discounts.min} to ${discounts.max}.`);
        }
      },
    },
    {
      name: "the generator includes every valid discount, from 0 to 100",
      check: ({ discounts }) => {
        if (!(discounts.min <= 0 && discounts.max >= 100)) {
          throw new Error(`From ${discounts.min} to ${discounts.max} leaves out some discounts between 0 and 100, which are the ones the function is for.`);
        }
      },
    },
    {
      name: "with your generator, \"never negative\" finds the agent's mistake",
      check: ({ discounts }) => {
        if (!wellWritten(discounts)) throw new Error("The bounds aren't well written (see the first case).");
        if (found(discounts, neverNegative(agentsDiscount)) === undefined) {
          throw new Error(`With discounts from ${discounts.min} to ${discounts.max}, 200 runs of "the total is never negative" find nothing wrong with the agent's function.`);
        }
      },
    },
    {
      name: "with your generator, \"never more than the subtotal\" finds the agent's mistake",
      check: ({ discounts }) => {
        if (!wellWritten(discounts)) throw new Error("The bounds aren't well written (see the first case).");
        if (found(discounts, neverMoreThanSubtotal(agentsDiscount)) === undefined) {
          throw new Error(`With discounts from ${discounts.min} to ${discounts.max}, 200 runs of "the total is never more than the subtotal" find nothing wrong with the agent's function.`);
        }
      },
    },
    {
      name: "with your generator, the fixed function rejects what it has to and passes the rest",
      check: ({ discounts }) => {
        if (!wellWritten(discounts)) throw new Error("The bounds aren't well written (see the first case).");
        const problem = found(discounts, (items, d) => {
          if (d < 0 || d > 100) {
            try {
              fixedDiscount(items, d);
              return false;
            } catch (e) {
              return e instanceof RangeError;
            }
          }
          return neverNegative(fixedDiscount)(items, d) && neverMoreThanSubtotal(fixedDiscount)(items, d);
        });
        if (problem !== undefined) throw new Error(`The fixed function fails on ${problem}.`);
      },
    },
  ],
};
