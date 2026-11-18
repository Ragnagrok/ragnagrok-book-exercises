// espera: TS2366 TS2322
// plot.ts with a new case, "withered", and nothing else changed (the prediction in section 14.4):
// water and nextDay lose their ending return (TS2366), plotToText its never (TS2322). isReady,
// harvest and sloppyHarvest compile as they are.
import { gridOf, gridToText, map, update, type Grid } from "rune";

/** What can be sown in the garden: a variant without data. */
export type Crop = "lettuce" | "tomato" | "carrot";

/** One square of the garden bed: empty soil, a stone path, or something growing. */
export type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean }
  | { readonly kind: "withered"; readonly crop: Crop };

export const emptyPlot: Plot = { kind: "empty" };
export const path: Plot = { kind: "path" };

/** A plot with `crop` just sown. */
export function sow(crop: Crop): Plot {
  return { kind: "growing", crop: crop, days: 0, watered: false };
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

/** Whether something is growing here and has grown enough to be harvested. */
export function isReady(plot: Plot): boolean {
  return plot.kind === "growing" && plot.days >= daysToHarvest(plot.crop);
}

/** The same plot, watered. Only what's growing gets watered. */
export function water(plot: Plot): Plot {
  switch (plot.kind) {
    case "empty":
    case "path":
      return plot;
    case "growing":
      return { ...plot, watered: true };
  }
}

/** The next morning: a watered plant grows one day, and nothing is watered anymore. */
export function nextDay(plot: Plot): Plot {
  switch (plot.kind) {
    case "empty":
    case "path":
      return plot;
    case "growing": {
      const days = plot.watered ? plot.days + 1 : plot.days;
      return { kind: "growing", crop: plot.crop, days: days, watered: false };
    }
  }
}

/** The plot after harvesting: what was ready is left empty, the rest as it was. */
export function harvest(plot: Plot): Plot {
  return isReady(plot) ? emptyPlot : plot;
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

/** A plot as text: "." for empty soil, "#" for a path, and for a plant its letter, days and "~" if watered. */
export function plotToText(plot: Plot): string {
  switch (plot.kind) {
    case "empty":
      return ".";
    case "path":
      return "#";
    case "growing": {
      const wet = plot.watered ? "~" : "";
      return `${cropLetter(plot.crop)}${plot.days}${wet}`;
    }
    default: {
      const impossible: never = plot;
      return impossible;
    }
  }
}

/** The garden as text. */
export function gardenToText(garden: Grid<Plot>): string {
  return gridToText(garden, plotToText);
}

/** The chapter's garden: chapter 13's four plants, with a stone path along the middle row. */
export function exampleGarden(): Grid<Plot> {
  let garden: Grid<Plot> = gridOf(4, 3, emptyPlot);
  garden = map(garden, (plot, p) => (p.y === 1 && p.x < 3 ? path : plot));
  garden = update(garden, { x: 0, y: 2 }, () => sow("lettuce"));
  garden = update(garden, { x: 1, y: 2 }, () => sow("lettuce"));
  garden = update(garden, { x: 3, y: 1 }, () => sow("tomato"));
  garden = update(garden, { x: 2, y: 0 }, () => sow("carrot"));
  return garden;
}

/** A day in the garden: water everything, then the next morning. */
export function oneDay(garden: Grid<Plot>): Grid<Plot> {
  return map(map(garden, water), nextDay);
}

/** What chapter 13's agent wrote, ported to the variant: it compiles, and it isn't empty soil. */
export function sloppyHarvest(plot: Plot): Plot {
  if (plot.kind === "growing" && plot.days >= daysToHarvest(plot.crop)) {
    return { ...plot, kind: "empty" };
  }
  return plot;
}
