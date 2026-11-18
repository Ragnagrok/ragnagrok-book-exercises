// What an agent answered. Write your judge before reading it (see enunciado.md).
import type { Color, Position } from "rune";

/**
 * A canvas with no edges: only the painted cells are stored, each with its color. The keys are
 * positions written as text; how they are written is up to the implementation.
 */
export type Canvas = ReadonlyMap<string, Color>;

/** The key of a position: its two coordinates, one after the other. */
function keyOf(p: Position): string {
  return `${p.x}${p.y}`;
}

/** A canvas with nothing painted. */
export const blank: Canvas = new Map<string, Color>();

/**
 * The same canvas, with the cell at `p` painted `color` (if it was painted already, the new
 * color replaces the old one). Any whole `x` and `y` are valid, also negative or large ones.
 * The canvas it receives stays as it was.
 */
export function paint(canvas: Canvas, p: Position, color: Color): Canvas {
  // Copies the canvas, so the one it receives stays as it was.
  return new Map(canvas).set(keyOf(p), color);
}

/** The color of the cell at `p`, or `undefined` if it isn't painted. */
export function colorAt(canvas: Canvas, p: Position): Color | undefined {
  return canvas.get(keyOf(p));
}
