// What a second agent wrote on top of shallow/garden.ts when asked to "harvest a whole row".
import { harvestAt, plotAt, type Garden } from "./garden.ts";

/** Harvests every plant of row `y` that is ready. */
export function harvestRow(garden: Garden, y: number): Garden {
  let result = garden;
  for (let x = 0; x < garden.plots.width; x++) {
    if (plotAt(result, { x: x, y: y }).kind === "growing") {
      result = harvestAt(result, { x: x, y: y });
    }
  }
  return result;
}
