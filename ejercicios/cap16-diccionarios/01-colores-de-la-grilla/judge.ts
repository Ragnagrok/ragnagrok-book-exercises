// The book's judge for "Los colores de la grilla". Sets and dictionaries are compared by their
// content, written as sorted lists: two Maps with the same keys and values are equal here
// even if they were filled in a different order.
import { expectEqual, fromText, type Color, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

function sortedColors(s: ReadonlySet<Color>): Color[] {
  return [...s].sort();
}

function sortedEntries(m: ReadonlyMap<Color, number>): string[] {
  return [...m.entries()].map(([c, n]) => `${c}: ${n}`).sort();
}

const mixed = fromText(`
  | R1   | B2 |      |
  | @ R3 |    | R1G1 |
`);

export const judge: Judge<typeof Skeleton> = {
  name: "The grid's colors",
  cases: [
    {
      name: "colorsUsed: an empty grid uses no color",
      check: ({ colorsUsed }) => expectEqual("colorsUsed", sortedColors(colorsUsed(fromText("| @ |   |"))), []),
    },
    {
      name: "colorsUsed: each color once, however many cells have it",
      check: ({ colorsUsed }) => expectEqual("colorsUsed", sortedColors(colorsUsed(mixed)), ["blue", "green", "red"]),
    },
    {
      name: "colorsUsed: the cursor's position doesn't matter",
      check: ({ colorsUsed }) => expectEqual("colorsUsed", sortedColors(colorsUsed(fromText("| K1 | @ |"))), ["black"]),
    },
    {
      name: "cellsPerColor: an empty grid gives an empty dictionary",
      check: ({ cellsPerColor }) => expectEqual("cellsPerColor", sortedEntries(cellsPerColor(fromText("| @ |   |"))), []),
    },
    {
      name: "cellsPerColor: counts cells, not marks (R3 counts once)",
      check: ({ cellsPerColor }) => expectEqual("cellsPerColor", sortedEntries(cellsPerColor(fromText("| @ R3 |"))), ["red: 1"]),
    },
    {
      name: "cellsPerColor: a mixed grid",
      check: ({ cellsPerColor }) => expectEqual("cellsPerColor", sortedEntries(cellsPerColor(mixed)), ["blue: 1", "green: 1", "red: 3"]),
    },
    {
      name: "cellsPerColor: a color on no cell is not a key",
      check: ({ cellsPerColor }) => expectEqual("cellsPerColor(mixed).has(\"black\")", cellsPerColor(mixed).has("black"), false),
    },
  ],
};
