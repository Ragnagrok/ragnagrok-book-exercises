import { samePosition, type Position } from "rune";

/** A level described by lists: one list of positions per kind of object (section 15.7). */
export interface Level {
  readonly width: number;
  readonly height: number;
  readonly walls: readonly Position[];
  readonly boxes: readonly Position[];
  readonly targets: readonly Position[];
  readonly player: Position;
}

/** Whether `p` is one of the positions of the list. (Given: use it.) */
export function isIn(ps: readonly Position[], p: Position): boolean {
  return ps.some((q) => samePosition(q, p));
}

/**
 * Whether the level is won: every box is on a target. In our levels there may be more targets
 * than boxes; the targets left over don't matter. Where the player stands doesn't matter
 * either. A level with no boxes is won.
 */
export function won(level: Level): boolean {
  // to do
  return false;
}
