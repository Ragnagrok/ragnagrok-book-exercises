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

/** A plot with `crop` just sown: no days grown, not watered yet. */
export function sow(crop: Crop): Plot {
  return { crop: crop, days: 0, watered: false };
}

/** The same plot, watered. */
export function water(plot: Plot): Plot {
  return { ...plot, watered: true };
}

/** Whether there's something sown that has grown enough to be harvested. */
export function isReady(plot: Plot): boolean {
  return plot.crop !== "none" && plot.days >= daysToHarvest(plot.crop);
}

/**
 * How many more days of growth the plot needs to be ready: 0 if it's ready already, and 0 for
 * an empty plot (there's nothing to wait for).
 */
export function daysLeft(plot: Plot): number {
  // to do
  return 0;
}

/** The plot with `crop` sown, if it was empty. If something is already sown, it stays as it was. */
export function sowIfEmpty(plot: Plot, crop: Crop): Plot {
  // to do
  return plot;
}

/**
 * Tending a plot in the morning: if it's empty, sow `crop`; if something is growing and isn't
 * ready, water it; if it's ready, leave it as it is, waiting for the harvest.
 */
export function tend(plot: Plot, crop: Crop): Plot {
  // to do
  return plot;
}
