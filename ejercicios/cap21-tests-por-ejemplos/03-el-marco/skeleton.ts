/**
 * The request you'll hand to an agent:
 *
 *   `frame(c, color)` puts exactly one mark of `color` on every cell of the grid's border
 *   (the cells of the first and last rows and columns) and none on the others. It works on
 *   grids of any size. Precondition: the cursor is on the south-west corner. It ends there.
 *
 * Before the agent writes anything, you write the examples. Each one says: starting from an
 * empty grid of `width` by `height`, with the cursor on (0, 0), `frame(c, "red")` has to leave
 * the grid `expected` (written the way `fromText` reads it).
 */
export interface Example {
  readonly width: number;
  readonly height: number;
  readonly expected: string;
}

/** Your examples for `frame`. */
export const examples: readonly Example[] = [
  // to do
];
