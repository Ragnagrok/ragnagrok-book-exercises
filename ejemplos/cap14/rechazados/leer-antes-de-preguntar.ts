// espera: TS2339
// The second option of the prediction in section 14.3: it reads `watered` before asking for `kind`.
type Crop = "lettuce" | "tomato" | "carrot";
type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

export function f(p: Plot): boolean {
  return p.watered && p.kind === "growing";
}
