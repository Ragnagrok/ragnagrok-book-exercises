// What an agent answered when we asked it to move the garden to a Map, "so that a big garden
// with few plants doesn't keep a plot per square". It has a deliberate mistake.
// Tested: the chapter's garden (4 by 3), three days, draws the same as before.
import { gridOf, gridToText, requires, type Position } from "rune";

export type Crop = "lettuce" | "tomato" | "carrot";

/** A sown plot. */
interface Plant {
  readonly crop: Crop;
  readonly days: number;
  readonly watered: boolean;
}

/** A garden. Make one with `emptyGarden` and change it only with this module's functions. */
export interface Garden {
  readonly width: number;
  readonly height: number;
  /** The sown plots, by `key(p)`. A position that isn't here is bare soil. */
  readonly plants: ReadonlyMap<string, Plant>;
  readonly basket: number;
}

/** The key of a position: "31" for (3, 1). */
function key(p: Position): string {
  return `${p.x}${p.y}`;
}

function isIn(garden: Garden, p: Position): boolean {
  return Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 && p.x < garden.width && p.y < garden.height;
}

function plantAt(garden: Garden, p: Position): Plant | undefined {
  requires(isIn(garden, p), `(${p.x}, ${p.y}) is outside the garden`);
  return garden.plants.get(key(p));
}

function withPlants(garden: Garden, plants: ReadonlyMap<string, Plant>, basket: number): Garden {
  return { width: garden.width, height: garden.height, plants: plants, basket: basket };
}

/** A `width` by `height` garden with nothing sown and an empty basket. */
export function emptyGarden(width: number, height: number): Garden {
  requires(Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0, "a garden needs a positive whole size");
  return { width: width, height: height, plants: new Map(), basket: 0 };
}

/** How many columns the garden has. */
export function width(garden: Garden): number {
  return garden.width;
}

/** How many rows the garden has. */
export function height(garden: Garden): number {
  return garden.height;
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

/** Sows `crop` at `p`. Precondition: `p` is in the garden and nothing is sown there. */
export function sow(garden: Garden, p: Position, crop: Crop): Garden {
  requires(plantAt(garden, p) === undefined, `(${p.x}, ${p.y}) is already sown`);
  const plants = new Map(garden.plants);
  plants.set(key(p), { crop: crop, days: 0, watered: false });
  return withPlants(garden, plants, garden.basket);
}

/** Waters the plant at `p`; watering bare soil does nothing. Precondition: `p` is in the garden. */
export function water(garden: Garden, p: Position): Garden {
  const plant = plantAt(garden, p);
  if (plant === undefined) {
    return garden;
  }
  const plants = new Map(garden.plants);
  plants.set(key(p), { ...plant, watered: true });
  return withPlants(garden, plants, garden.basket);
}

/** The next morning: every watered plant grows one day, and everything is dry again. */
export function nextDay(garden: Garden): Garden {
  const plants = new Map<string, Plant>();
  for (const [k, plant] of garden.plants) {
    plants.set(k, { ...plant, days: plant.watered ? plant.days + 1 : plant.days, watered: false });
  }
  return withPlants(garden, plants, garden.basket);
}

/** Whether the plant at `p` can be harvested. Precondition: `p` is in the garden. */
export function isReadyAt(garden: Garden, p: Position): boolean {
  const plant = plantAt(garden, p);
  return plant !== undefined && plant.days >= daysToHarvest(plant.crop);
}

/** Harvests the plant at `p` into the basket. Precondition: `isReadyAt(garden, p)`. */
export function harvest(garden: Garden, p: Position): Garden {
  requires(isReadyAt(garden, p), `nothing ready to harvest at (${p.x}, ${p.y})`);
  const plants = new Map(garden.plants);
  plants.delete(key(p));
  return withPlants(garden, plants, garden.basket + 1);
}

/** How many plants are ready to harvest. */
export function readyCount(garden: Garden): number {
  let count = 0;
  for (const plant of garden.plants.values()) {
    if (plant.days >= daysToHarvest(plant.crop)) {
      count = count + 1;
    }
  }
  return count;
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
  return gridToText(gridOf(garden.width, garden.height, "."), (soil, p) => {
    const plant = garden.plants.get(key(p));
    if (plant === undefined) {
      return soil;
    }
    return `${letter(plant.crop)}${plant.days}${plant.watered ? "~" : ""}`;
  });
}
