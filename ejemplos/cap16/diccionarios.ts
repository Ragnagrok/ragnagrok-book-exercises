// Chapter 16's code. Every `ts id=…` block of the chapter is a verbatim piece of this file
// (diccionarios.test.ts checks it).
import { gridOf, gridToText, map, noMarks, withCursor, type Color, type Marks, type Position } from "rune";
import type { Level, Week } from "../cap15/listas.ts";

export const used = new Set<Color>(["red", "blue", "red"]);

export function distinctColors(cs: readonly Color[]): number {
  return new Set(cs).size;
}

export function indexByLabel(weeks: readonly Week[]): Map<string, Week> {
  const byLabel = new Map<string, Week>();
  for (const w of weeks) {
    byLabel.set(w.label, w);
  }
  return byLabel;
}

export function tally(cs: readonly Color[]): Map<Color, number> {
  const counts = new Map<Color, number>();
  for (const c of cs) {
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return counts;
}

export function tallyAll(cs: readonly Color[]): Marks {
  let counts: Marks = noMarks;
  for (const c of cs) {
    counts = { ...counts, [c]: counts[c] + 1 };
  }
  return counts;
}

export const visited = new Set<Position>([{ x: 0, y: 0 }, { x: 0, y: 0 }]);

/** The key of a position: its two coordinates, with a comma in between. */
export function keyOf(p: Position): string {
  return `${p.x},${p.y}`;
}

export interface SparseLevel {
  readonly width: number;
  readonly height: number;
  readonly walls: ReadonlySet<string>;
  readonly boxes: ReadonlySet<string>;
  readonly targets: ReadonlySet<string>;
  readonly player: Position;
}

export function keysOf(ps: readonly Position[]): ReadonlySet<string> {
  return new Set(ps.map(keyOf));
}

export function toSparse(level: Level): SparseLevel {
  return {
    width: level.width,
    height: level.height,
    walls: keysOf(level.walls),
    boxes: keysOf(level.boxes),
    targets: keysOf(level.targets),
    player: level.player,
  };
}

/** Whether the player or a box could step onto `p`: there's no wall and no box there. */
export function isFree(level: SparseLevel, p: Position): boolean {
  const k = keyOf(p);
  return !level.walls.has(k) && !level.boxes.has(k);
}

/** Whether every box is on a target. */
export function won(level: SparseLevel): boolean {
  for (const box of level.boxes) {
    if (!level.targets.has(box)) {
      return false;
    }
  }
  return true;
}

/** The symbol of position `p`: # wall, $ box, . target, * box on a target. */
function symbolAt(level: SparseLevel, p: Position): string {
  const k = keyOf(p);
  if (level.walls.has(k)) return "#";
  const box = level.boxes.has(k);
  const target = level.targets.has(k);
  if (box && target) return "*";
  if (box) return "$";
  if (target) return ".";
  return "";
}

/** The level as text, the same drawing as chapter 15's `drawLevel`. */
export function drawSparse(level: SparseLevel): string {
  const symbols = map(gridOf(level.width, level.height, ""), (_, p) => symbolAt(level, p));
  return gridToText(withCursor(symbols, level.player), (s) => s);
}

/** The same boxes, with the one at `from` now at `to`. Precondition: there's a box at `from`. */
export function moveBox(boxes: ReadonlySet<string>, from: Position, to: Position): ReadonlySet<string> {
  const next = new Set(boxes);
  next.delete(keyOf(from));
  next.add(keyOf(to));
  return next;
}

/** The same counts, with one more of `c`. */
export function countOne(counts: ReadonlyMap<Color, number>, c: Color): ReadonlyMap<Color, number> {
  return new Map(counts).set(c, (counts.get(c) ?? 0) + 1);
}

/** A square of a dense level: every cell of the grid has one. */
export type Square =
  | { readonly kind: "wall" }
  | { readonly kind: "floor"; readonly box: boolean; readonly target: boolean };
