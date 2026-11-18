// What an agent answered when we asked it for `nextDay`. It has a deliberate mistake: the
// exercise is to find it and write the case that reveals it (see enunciado.md).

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
 *
 * Exhaustive over `kind`, so the compiler checks every state. Tested by watering the chapter's
 * garden every day for three days: the lettuces are ready on day three.
 */
export function nextDay(plot: Plot): Plot {
  switch (plot.kind) {
    case "empty":
      return plot;
    case "path":
      return plot;
    case "growing":
      return { kind: "growing", crop: plot.crop, days: plot.days + 1, watered: false };
    default: {
      const impossible: never = plot;
      return impossible;
    }
  }
}
