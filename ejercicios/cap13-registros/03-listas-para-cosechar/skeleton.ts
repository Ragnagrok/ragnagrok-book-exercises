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
 */
export function readyCount(garden: Grid<Plot>, crop: Crop): number {
  // to do
  return 0;
}
