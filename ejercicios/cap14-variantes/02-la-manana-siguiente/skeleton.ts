/** What can be sown in the garden. */
export type Crop = "lettuce" | "tomato" | "carrot";

/** One square of the garden bed: empty soil, a stone path, or something growing. */
export type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

/**
 * The next morning. A plant that was watered grows one day; one that wasn't keeps its days.
 * Either way, it wakes up dry (not watered). Empty soil and paths stay as they are.
 */
export function nextDay(plot: Plot): Plot {
  // to do
  return plot;
}
