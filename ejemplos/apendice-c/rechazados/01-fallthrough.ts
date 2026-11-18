// espera: TS7029
// Appendix C: `noFallthroughCasesInSwitch`. A case that does something and doesn't end with
// `return` or `break` falls into the next one. Here east also takes a step north.
import type { Cursor, Direction } from "rune";

export function stepTowards(c: Cursor, d: Direction): void {
  switch (d) {
    case "east":
      c.move("east");
    case "north":
      c.move("north");
      break;
    case "south":
      c.move("south");
      break;
    case "west":
      c.move("west");
      break;
  }
}
