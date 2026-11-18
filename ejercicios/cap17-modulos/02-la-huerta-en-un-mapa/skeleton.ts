// The garden module, with another representation: only the sown plots, in a Map (chapter 16).
// The interface is the same as in exercise 01: same names, same contracts.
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

/** The key of a position in `plants`. Different positions must have different keys. */
function key(p: Position): string {
  // to do
  return "";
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
  // to do
  return { width: width, height: height, plants: new Map(), basket: 0 };
}

/** How many columns the garden has. */
export function width(garden: Garden): number {
  // to do
  return 0;
}

/** How many rows the garden has. */
export function height(garden: Garden): number {
  // to do
  return 0;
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
  // to do
  return garden;
}

/** Waters the plant at `p`; watering bare soil does nothing. Precondition: `p` is in the garden. */
export function water(garden: Garden, p: Position): Garden {
  // to do
  return garden;
}

/** The next morning: every watered plant grows one day, and everything is dry again. */
export function nextDay(garden: Garden): Garden {
  // to do
  return garden;
}

/** Whether the plant at `p` can be harvested. Precondition: `p` is in the garden. */
export function isReadyAt(garden: Garden, p: Position): boolean {
  // to do
  return false;
}

/** Harvests the plant at `p` into the basket. Precondition: `isReadyAt(garden, p)`. */
export function harvest(garden: Garden, p: Position): Garden {
  // to do
  return garden;
}

/** How many plants are ready to harvest. */
export function readyCount(garden: Garden): number {
  // to do
  return 0;
}

/** How many plants are in the basket. */
export function harvested(garden: Garden): number {
  // to do
  return 0;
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
  // to do
  return "";
}
