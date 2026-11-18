// espera: eslint @typescript-eslint/switch-exhaustiveness-check
// Section 9.4: in a procedure, the forgotten case compiles. The compiler has nothing to
// complain about: a procedure doesn't promise to return anything. The book's linter does see it.
import type { Direction } from "rune";
import type { Cursor } from "rune";

export function markByDirection(c: Cursor, d: Direction): void {
  switch (d) {
    case "north":
      c.put("blue");
      break;
    case "east":
      c.put("red");
      break;
    case "south":
      c.put("green");
      break;
  }
}
