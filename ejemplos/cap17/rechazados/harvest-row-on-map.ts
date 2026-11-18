// espera: TS2339
// Section 17.4: harvest-row.ts, unchanged except for the import, on top of garden-map.ts.
// It read `garden.plots.width`, which was never part of the interface.
import { harvest, isReadyAt, type Garden } from "../garden-map.ts";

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
