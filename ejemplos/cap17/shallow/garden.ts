// The garden as a first agent wrote it: every piece is exported, and the rules are left to
// whoever calls. Chapter 17 lists its exports; modulos.test.ts runs it.
import { at, gridOf, gridToText, inside, map, update, type Grid, type Position } from "rune";

export type Crop = "lettuce" | "tomato" | "carrot";

export type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

export interface Garden {
  readonly plots: Grid<Plot>;
  readonly basket: number;
}

export const empty: Plot = { kind: "empty" };

export function emptyGarden(width: number, height: number): Garden {
  return { plots: gridOf(width, height, empty), basket: 0 };
}

/** Whether `p` is in the garden. */
export function isInside(garden: Garden, p: Position): boolean {
  return inside(garden.plots, p);
}

/** The plot at `p`. Precondition: `isInside(garden, p)`. */
export function plotAt(garden: Garden, p: Position): Plot {
  return at(garden.plots, p);
}

/** The garden with `plot` at `p`. Precondition: `isInside(garden, p)`. */
export function setPlot(garden: Garden, p: Position, plot: Plot): Garden {
  return { plots: update(garden.plots, p, () => plot), basket: garden.basket };
}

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

export function isReady(plot: Plot): boolean {
  return plot.kind === "growing" && plot.days >= daysToHarvest(plot.crop);
}

/** Empties the plot at `p` and adds one to the basket. Precondition: the plot is ready (not checked here). */
export function harvestAt(garden: Garden, p: Position): Garden {
  return { plots: update(garden.plots, p, () => empty), basket: garden.basket + 1 };
}

export function nextDay(garden: Garden): Garden {
  const plots = map(garden.plots, (plot): Plot => {
    if (plot.kind === "empty") {
      return plot;
    }
    return { ...plot, days: plot.watered ? plot.days + 1 : plot.days, watered: false };
  });
  return { plots: plots, basket: garden.basket };
}

export function letter(crop: Crop): string {
  switch (crop) {
    case "lettuce":
      return "L";
    case "tomato":
      return "T";
    case "carrot":
      return "C";
  }
}

export function draw(garden: Garden): string {
  return gridToText(garden.plots, (plot) => {
    if (plot.kind === "empty") {
      return ".";
    }
    return `${letter(plot.crop)}${plot.days}${plot.watered ? "~" : ""}`;
  });
}
