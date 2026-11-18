// Programs as values, and two combinators over them: chapter 22, section 22.7.
//
// The combinator isn't called `then` because a module that exports `then` is a "thenable":
// `await import(...)` calls that `then` as if the module were a promise, and waits forever.

import type { Cursor } from "rune";

// #region pieces
/** A program for the cursor, as a value: something `run` can run. */
export type Program = (c: Cursor) => void;

/** The program that does nothing. */
export const skip: Program = () => {};

/** The program that does `first` and then `second`. */
export function andThen(first: Program, second: Program): Program {
  return (c) => {
    first(c);
    second(c);
  };
}
// #endregion
