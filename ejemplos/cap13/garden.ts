// Chapter 13's garden: a grid whose cells are records the reader defines. Every ```ts id=…```
// block of libro/13-registros.md is a verbatim piece of this file (registros.test.ts checks it).
import { at, gridOf, gridToText, map, positions, update, type Grid, type Position } from "rune";

/** What can be sown in the garden: a variant without data, like `Color`. */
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

export const emptyPlot: Plot = { crop: "none", days: 0, watered: false };

/** A plot with `crop` just sown: no days grown, not watered yet. */
export function sow(crop: Crop): Plot {
  return { crop: crop, days: 0, watered: false };
}

/** The same plot, watered. */
export function water(plot: Plot): Plot {
  return { crop: plot.crop, days: plot.days, watered: true };
}

/** The same plot, watered (written with a spread: copy everything, change one field). */
export function waterShort(plot: Plot): Plot {
  return { ...plot, watered: true };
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

/** Whether there's something sown that has grown enough to be harvested. */
export function isReady(plot: Plot): boolean {
  return plot.crop !== "none" && plot.days >= daysToHarvest(plot.crop);
}

/** The next morning: a watered plant grows one day, and nothing is watered anymore. */
export function nextDay(plot: Plot): Plot {
  if (plot.crop !== "none" && plot.watered) {
    return { crop: plot.crop, days: plot.days + 1, watered: false };
  }
  return { ...plot, watered: false };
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

/** The garden, with `crop` just sown at `p`. */
export function sowAt(garden: Grid<Plot>, p: Position, crop: Crop): Grid<Plot> {
  return update(garden, p, () => sow(crop));
}

/** The chapter's garden: 4 columns by 3 rows, four plots sown. */
export function exampleGarden(): Grid<Plot> {
  let garden = gridOf(4, 3, emptyPlot);
  garden = sowAt(garden, { x: 0, y: 2 }, "lettuce");
  garden = sowAt(garden, { x: 1, y: 2 }, "lettuce");
  garden = sowAt(garden, { x: 3, y: 1 }, "tomato");
  garden = sowAt(garden, { x: 2, y: 0 }, "carrot");
  return garden;
}

/** Waters every plot of the garden. */
export function waterAll(garden: Grid<Plot>): Grid<Plot> {
  return map(garden, water);
}

/** A day in the garden: water everything, then the next morning. */
export function oneDay(garden: Grid<Plot>): Grid<Plot> {
  return map(waterAll(garden), nextDay);
}

/** How many plots are ready to harvest, walking the grid column by column, row by row. */
export function readyCount(garden: Grid<Plot>): number {
  let count = 0;
  for (let y = 0; y < garden.height; y++) {
    for (let x = 0; x < garden.width; x++) {
      if (isReady(at(garden, { x: x, y: y }))) {
        count = count + 1;
      }
    }
  }
  return count;
}

/** The same count, walking the list of positions that Rune gives. */
export function readyCountWithPositions(garden: Grid<Plot>): number {
  let count = 0;
  for (const p of positions(garden)) {
    if (isReady(at(garden, p))) {
      count = count + 1;
    }
  }
  return count;
}

/** A spot as the seed plan writes it: rows counted from the top, the way you read a sheet. */
export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** What the plan says goes on the top row, second column. */
export const planned: Spot = { x: 1, y: 0 };

/** The same idea, with fields named after what they mean. */
export interface PlanSpot {
  readonly column: number;
  readonly rowFromTop: number;
}

/** Where a spot of the plan is on the grid, whose rows count from the bottom. */
export function toPosition(garden: Grid<Plot>, spot: PlanSpot): Position {
  return { x: spot.column, y: garden.height - 1 - spot.rowFromTop };
}

// Section 13.4: two records with the same content aren't the same record.
const a = sow("lettuce");
const b = sow("lettuce");
const same = a === b; // false
export { a, b, same };
