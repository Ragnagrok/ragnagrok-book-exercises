// espera: eslint @typescript-eslint/no-explicit-any
// Section 3.5: writing `any` by hand also switches the compiler off, and it doesn't complain. The linter does.
import type { Cursor } from "rune";

export function putSeveral(c: Cursor, amount: any) {
  for (let i = 0; i < amount; i++) {
    c.put("red");
  }
}

export const program = (c: Cursor) => putSeveral(c, "three");
