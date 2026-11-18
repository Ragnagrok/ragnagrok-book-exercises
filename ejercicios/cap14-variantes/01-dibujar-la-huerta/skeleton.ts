/** What can be sown in the garden. */
export type Crop = "lettuce" | "tomato" | "carrot";

/** One square of the garden bed: empty soil, a stone path, or something growing. */
export type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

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

/** Whether something is growing here and has grown at least the days its crop needs. */
export function isReady(plot: Plot): boolean {
  // to do
  return false;
}

/** The same plot, watered. Only what's growing gets watered: soil and paths stay as they are. */
export function water(plot: Plot): Plot {
  // to do
  return plot;
}

/**
 * A plot as text: "." for empty soil, "#" for a path, and for a plant its crop's letter, its
 * days and "~" if it's watered ("T2~"). Write it with a `switch` on `plot.kind` and a `default`
 * that says no case is left (section 14.4).
 */
export function plotToText(plot: Plot): string {
  // to do
  return "";
}
