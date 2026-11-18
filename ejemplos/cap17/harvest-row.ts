// The same request, on top of the garden that hides its plots (garden.ts).
import { harvest, isReadyAt, type Garden } from "./garden.ts";

/** Harvests every plant of row `y` that is ready. */
export function harvestRow(garden: Garden, y: number): Garden {
  let result = garden;
  for (let x = 0; x < garden.plots.width; x++) {
    if (isReadyAt(result, { x: x, y: y })) {
      result = harvest(result, { x: x, y: y });
    }
  }
  return result;
}
