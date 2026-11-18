import { at, colors, positions, type Color, type Grid, type Marks } from "rune";

/** The colors that appear on at least one cell of the grid. */
export function colorsUsed(g: Grid<Marks>): ReadonlySet<Color> {
  // to do
  return new Set<Color>();
}

/**
 * For each color that appears on the grid, how many cells have at least one mark of that
 * color (cells, not marks: a cell with R3 counts once). A color that appears on no cell is not
 * a key of the dictionary.
 */
export function cellsPerColor(g: Grid<Marks>): ReadonlyMap<Color, number> {
  // to do
  return new Map<Color, number>();
}
