// espera: TS2339
// The third option of the prediction in section 14.3: after ruling out empty soil, `p` can still be a path.
type Crop = "lettuce" | "tomato" | "carrot";
type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

export function f(p: Plot): number {
  return p.kind === "empty" ? 0 : p.days;
}
