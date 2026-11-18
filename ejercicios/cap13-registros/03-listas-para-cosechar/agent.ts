// What an agent answered when we asked it for `readyCount`. It has a deliberate mistake:
// the exercise is to write the judge that finds it (see enunciado.md).

import { at, type Grid } from "rune";

/** What can be sown in the garden. */
export type Crop = "lettuce" | "tomato" | "carrot";

/** One square of the garden bed. */
export interface Plot {
  /** What's sown here, or "none" if the plot is empty. */
  readonly crop: Crop | "none";
  /** How many days it has grown since it was sown. */
  readonly days: number;
  /** Whether it was watered today. */
  readonly watered: boolean;
}

/** How many days of growth a crop needs to be ready. It's our garden's rule, not botany's. */
export function daysToHarvest(crop: Crop): number {
  switch (crop) {
    case "lettuce":
      return 3;
    case "carrot":
      return 4;
    case "tomato":
      return 5;
  }
}

/**
 * How many plots of the garden have `crop` sown and are ready to harvest: they have grown at
 * least `daysToHarvest(crop)` days. Plots of other crops and empty plots don't count.
 *
 * Tested on the chapter's garden after six days of watering: 2 lettuces, 1 carrot, 1 tomato.
 */
export function readyCount(garden: Grid<Plot>, crop: Crop): number {
  let count = 0;
  for (let y = 0; y < garden.height; y++) {
    for (let x = 0; x < garden.width; x++) {
      const plot = at(garden, { x: x, y: y });
      if (plot.crop === crop && plot.days > daysToHarvest(crop)) {
        count = count + 1;
      }
    }
  }
  return count;
}
