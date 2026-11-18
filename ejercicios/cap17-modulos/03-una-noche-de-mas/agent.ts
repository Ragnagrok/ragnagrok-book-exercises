// What an agent answered when we asked it for `water` and `nextDay`. It has a deliberate
// mistake: the exercise is to write the judge that finds it (see enunciado.md).
// Tested: sow a lettuce and water it every day; on the third morning it is ready.
import { at, gridOf, gridToText, inside, map, positions, requires, update, type Grid, type Position } from "rune";

/** What can be sown. */
export type Crop = "lettuce" | "tomato" | "carrot";

/** One square of the bed. Not exported: outside this file nobody knows plots exist. */
type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

/** A garden. Make one with `emptyGarden` and change it only with this module's functions. */
export interface Garden {
  readonly plots: Grid<Plot>;
  /** How many plants have been harvested so far. */
  readonly basket: number;
}

const empty: Plot = { kind: "empty" };

/** A `width` by `height` garden with nothing sown and an empty basket. */
export function emptyGarden(width: number, height: number): Garden {
  return { plots: gridOf(width, height, empty), basket: 0 };
}

/** How many columns the garden has. */
export function width(garden: Garden): number {
  return garden.plots.width;
}

/** How many rows the garden has. */
export function height(garden: Garden): number {
  return garden.plots.height;
}

function plotAt(garden: Garden, p: Position): Plot {
  requires(inside(garden.plots, p), `(${p.x}, ${p.y}) is outside the garden`);
  return at(garden.plots, p);
}

function daysToHarvest(crop: Crop): number {
  switch (crop) {
    case "lettuce":
      return 3;
    case "carrot":
      return 4;
    case "tomato":
      return 5;
  }
}

function isReady(plot: Plot): boolean {
  return plot.kind === "growing" && plot.days >= daysToHarvest(plot.crop);
}

/** Sows `crop` at `p`. Precondition: `p` is in the garden and nothing is sown there. */
export function sow(garden: Garden, p: Position, crop: Crop): Garden {
  requires(plotAt(garden, p).kind === "empty", `(${p.x}, ${p.y}) is already sown`);
  const sown: Plot = { kind: "growing", crop: crop, days: 0, watered: false };
  return { plots: update(garden.plots, p, () => sown), basket: garden.basket };
}

/** Waters the plant at `p`; watering bare soil does nothing. Precondition: `p` is in the garden. */
export function water(garden: Garden, p: Position): Garden {
  const plot = plotAt(garden, p);
  if (plot.kind === "empty") {
    return garden;
  }
  return { plots: update(garden.plots, p, () => ({ ...plot, watered: true })), basket: garden.basket };
}

/** The next morning: every watered plant grows one day, and everything is dry again. */
export function nextDay(garden: Garden): Garden {
  const plots = map(garden.plots, (plot): Plot => {
    if (plot.kind === "empty") {
      return plot;
    }
    return { ...plot, days: plot.watered ? plot.days + 1 : plot.days };
  });
  return { plots: plots, basket: garden.basket };
}

/** Whether the plant at `p` can be harvested. Precondition: `p` is in the garden. */
export function isReadyAt(garden: Garden, p: Position): boolean {
  return isReady(plotAt(garden, p));
}

/** Harvests the plant at `p` into the basket. Precondition: `isReadyAt(garden, p)`. */
export function harvest(garden: Garden, p: Position): Garden {
  requires(isReadyAt(garden, p), `nothing ready to harvest at (${p.x}, ${p.y})`);
  return { plots: update(garden.plots, p, () => empty), basket: garden.basket + 1 };
}

/** How many plants are ready to harvest. */
export function readyCount(garden: Garden): number {
  return positions(garden.plots).filter((p) => isReadyAt(garden, p)).length;
}

/** How many plants are in the basket. */
export function harvested(garden: Garden): number {
  return garden.basket;
}

function letter(crop: Crop): string {
  switch (crop) {
    case "lettuce":
      return "L";
    case "tomato":
      return "T";
    case "carrot":
      return "C";
  }
}

/** The garden as text: "." for bare soil; a crop's letter, its days and "~" if it's watered. */
export function draw(garden: Garden): string {
  return gridToText(garden.plots, (plot) => {
    if (plot.kind === "empty") {
      return ".";
    }
    return `${letter(plot.crop)}${plot.days}${plot.watered ? "~" : ""}`;
  });
}
