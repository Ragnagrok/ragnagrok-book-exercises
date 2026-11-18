// What an agent answered when we asked it for `harvest`. It has a deliberate mistake: the
// exercise is to find it and write the case that reveals it (see enunciado.md).

import { gridToText, map, type Grid } from "rune";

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

/** An empty plot. Every empty plot is exactly this one. */
export const emptyPlot: Plot = { crop: "none", days: 0, watered: false };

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

/** Whether the plot has something sown that has grown at least the days its crop needs. */
export function isReady(plot: Plot): boolean {
  return plot.crop !== "none" && plot.days >= daysToHarvest(plot.crop);
}

/** The letter that stands for a crop in the drawing. */
export function cropLetter(crop: Crop): string {
  switch (crop) {
    case "lettuce":
      return "L";
    case "tomato":
      return "T";
    case "carrot":
      return "C";
  }
}

/** A plot as text: "." if empty; otherwise the crop's letter, its days and "~" if it's watered. */
export function plotToText(plot: Plot): string {
  if (plot.crop === "none") {
    return ".";
  }
  const wet = plot.watered ? "~" : "";
  return `${cropLetter(plot.crop)}${plot.days}${wet}`;
}

/** The garden as text. */
export function gardenToText(garden: Grid<Plot>): string {
  return gridToText(garden, plotToText);
}

/**
 * The garden after harvesting: every plot that was ready is left empty (exactly `emptyPlot`),
 * and every other plot stays as it was. The cursor stays where it was.
 *
 * Tested on the chapter's garden after three days: the drawing shows the two lettuces gone and
 * everything else in place.
 */
export function harvest(garden: Grid<Plot>): Grid<Plot> {
  return map(garden, (plot): Plot => (isReady(plot) ? { ...plot, crop: "none" } : plot));
}
