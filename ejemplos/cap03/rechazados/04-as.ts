// espera: eslint @typescript-eslint/consistent-type-assertions
// Section 3.5: `as` tells the compiler "trust me". The compiler trusts; the linter doesn't.
import type { Color } from "rune";

export function readColor(text: string): Color {
  return text as Color;
}

export const color = readColor("violet");
