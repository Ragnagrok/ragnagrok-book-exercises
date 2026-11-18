// Rune's smallest pieces: colors, directions, positions and failures.

/** The four mark colors. */
export type Color = "red" | "blue" | "green" | "black";

/** All the colors, in the order cells always list them. */
export const colors: readonly Color[] = ["blue", "black", "red", "green"];

/** The four directions. North adds 1 to `y`. */
export type Direction = "north" | "east" | "south" | "west";

/** All the directions, clockwise from north. */
export const directions: readonly Direction[] = ["north", "east", "south", "west"];

/**
 * A position on the grid. `x` is the column (0 on the left) and `y` is the row
 * (0 at the bottom). North adds 1 to `y`.
 */
export interface Position {
  readonly x: number;
  readonly y: number;
}

/** The opposite direction: the opposite of north is south. */
export function opposite(d: Direction): Direction {
  switch (d) {
    case "north":
      return "south";
    case "south":
      return "north";
    case "east":
      return "west";
    case "west":
      return "east";
  }
}

/** The position next to `p`, towards `d`. It doesn't look at edges: `inside` does that. */
export function neighbor(p: Position, d: Direction): Position {
  switch (d) {
    case "north":
      return { x: p.x, y: p.y + 1 };
    case "south":
      return { x: p.x, y: p.y - 1 };
    case "east":
      return { x: p.x + 1, y: p.y };
    case "west":
      return { x: p.x - 1, y: p.y };
  }
}

/** Whether two positions are the same. */
export function samePosition(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

/**
 * A failure: the program asked for something that couldn't be done. It carries the reason,
 * written for a person or an agent to read.
 */
export class Failure extends Error {
  readonly reason: string;

  constructor(reason: string) {
    super(`failure: ${reason}`);
    this.name = "Failure";
    this.reason = reason;
  }
}

/**
 * Declares a precondition. If `condition` is false, the program fails with `reason`.
 *
 *     requires(size >= 2, "the size of the square must be at least 2");
 */
export function requires(condition: boolean, reason: string): void {
  if (!condition) {
    throw new Failure(reason);
  }
}

/**
 * Equality of values: numbers, strings, booleans, and the objects, arrays, maps and sets that
 * hold them. Maps are equal when they have the same keys with equal values; sets, when they
 * have the same elements (keys and elements are compared as JavaScript does, by identity).
 */
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map) || !(b instanceof Map) || a.size !== b.size) return false;
    for (const [key, value] of a) {
      if (!b.has(key) || !sameValue(value, b.get(key))) return false;
    }
    return true;
  }
  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set) || !(b instanceof Set) || a.size !== b.size) return false;
    for (const element of a) {
      if (!b.has(element)) return false;
    }
    return true;
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (!sameValue(Reflect.get(a, k), Reflect.get(b, k))) return false;
  }
  return true;
}
