// A helper an agent added to its tests "so as not to wait five days for a tomato".
// It compiles: the module hides the name `Plot`, not the shape of a garden.
import { update, type Position } from "rune";
import type { Garden } from "./garden.ts";

/** A garden with a tomato ready to harvest at `p`. */
export function ripeTomatoAt(garden: Garden, p: Position): Garden {
  return {
    plots: update(garden.plots, p, () => ({ kind: "growing", crop: "tomato", days: 5, watered: false })),
    basket: garden.basket,
  };
}
