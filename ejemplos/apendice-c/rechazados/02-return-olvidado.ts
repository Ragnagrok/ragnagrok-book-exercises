// espera: TS7030
// Appendix C: `noImplicitReturns`. The function says it may give `undefined`, so `strict`
// alone accepts it; the option still asks that every path say what it gives.
import type { Color } from "rune";

export function warmest(colors: readonly Color[]): Color | undefined {
  for (const c of colors) {
    if (c === "red") {
      return c;
    }
  }
}
