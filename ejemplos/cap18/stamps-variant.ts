// Section 18.7: the stamps as a variant (chapter 14) and two functions over it.
import type { Color, Cursor, Direction } from "rune";

export type Stamp =
  | { readonly kind: "dot"; readonly color: Color }
  | { readonly kind: "bar"; readonly color: Color; readonly length: number }
  | { readonly kind: "frame"; readonly color: Color; readonly width: number; readonly height: number };

/** Presses `s` with its south-west corner on the cursor's cell. The cursor ends where it started. */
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
    case "frame": {
      const sides: readonly (readonly [Direction, number])[] = [
        ["east", s.width - 1],
        ["north", s.height - 1],
        ["west", s.width - 1],
        ["south", s.height - 1],
      ];
      for (const [d, steps] of sides) {
        for (let i = 0; i < steps; i++) {
          c.put(s.color);
          c.move(d);
        }
      }
      break;
    }
  }
}

/** How many marks `press` puts. */
export function marks(s: Stamp): number {
  switch (s.kind) {
    case "dot":
      return 1;
    case "bar":
      return s.length;
    case "frame":
      return 2 * s.width + 2 * s.height - 4;
  }
}
