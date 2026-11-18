// espera: eslint @typescript-eslint/no-non-null-assertion
import type { Color } from "rune";

export function tally(cs: readonly Color[]): Map<Color, number> {
  const counts = new Map<Color, number>();
  for (const c of cs) {
    if (!counts.has(c)) {
      counts.set(c, 0);
    }
    counts.set(c, counts.get(c)! + 1);
  }
  return counts;
}
