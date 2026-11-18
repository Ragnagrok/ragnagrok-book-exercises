// espera: eslint @typescript-eslint/switch-exhaustiveness-check
// Section 18.7: a new case of the variant. `press` returns nothing, so the compiler doesn't
// complain about the missing case; the lint does.
import type { Color, Cursor } from "rune";

export type Stamp =
  | { readonly kind: "dot"; readonly color: Color }
  | { readonly kind: "bar"; readonly color: Color; readonly length: number }
  | { readonly kind: "cross"; readonly color: Color; readonly arm: number };

export function press(c: Cursor, s: Stamp): void {
  switch (s.kind) {
    case "dot":
      c.put(s.color);
      break;
    case "bar":
      for (let i = 0; i < s.length; i++) {
        c.put(s.color);
        if (i < s.length - 1) c.move("east");
      }
      for (let i = 0; i < s.length - 1; i++) c.move("west");
      break;
  }
}
