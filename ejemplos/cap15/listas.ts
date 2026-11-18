// Chapter 15's code. Every `ts id=…` block of the chapter is a verbatim piece of this file
// (listas.test.ts checks it), so what the chapter shows compiles and is the code the tests run.
import { gridOf, gridToText, map, samePosition, withCursor, type Position } from "rune";

export const rain: readonly number[] = [1, 3, 2, 0];

export function totalRain(rain: readonly number[]): number {
  let total = 0;
  for (const days of rain) {
    total = total + days;
  }
  return total;
}

export function totalRainByIndex(rain: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < rain.length; i++) {
    total = total + rain[i];
  }
  return total;
}

export function totalRainFencePost(rain: readonly number[]): number {
  let total = 0;
  for (let i = 0; i <= rain.length; i++) {
    total = total + rain[i];
  }
  return total;
}

export function dryDaysByHand(rain: readonly number[]): number[] {
  const result: number[] = [];
  for (const days of rain) {
    result.push(7 - days);
  }
  return result;
}

export function mapList<T, U>(xs: readonly T[], f: (x: T) => U): U[] {
  const result: U[] = [];
  for (const x of xs) {
    result.push(f(x));
  }
  return result;
}

export function filterList<T>(xs: readonly T[], keep: (x: T) => boolean): T[] {
  const result: T[] = [];
  for (const x of xs) {
    if (keep(x)) {
      result.push(x);
    }
  }
  return result;
}

export function reduceList<T, A>(xs: readonly T[], update: (acc: A, x: T) => A, initial: A): A {
  let acc = initial;
  for (const x of xs) {
    acc = update(acc, x);
  }
  return acc;
}

export function findFirst<T>(xs: readonly T[], wanted: (x: T) => boolean): T | undefined {
  for (const x of xs) {
    if (wanted(x)) {
      return x;
    }
  }
  return undefined;
}

export interface Week {
  readonly label: string;
  readonly rainyDays: number;
  readonly maxTemp: number;
}

export const weeks: readonly Week[] = [
  { label: "W1", rainyDays: 1, maxTemp: 24 },
  { label: "W2", rainyDays: 3, maxTemp: 19 },
  { label: "W3", rainyDays: 2, maxTemp: 21 },
  { label: "W4", rainyDays: 0, maxTemp: 27 },
];

export function rainyLabels(weeks: readonly Week[]): string[] {
  return weeks.filter((w) => w.rainyDays > 0).map((w) => w.label);
}

export function totalRainyDays(weeks: readonly Week[]): number {
  return weeks.reduce((sum, w) => sum + w.rainyDays, 0);
}

/** The middle value of the list, once sorted. (An agent's version: it sorts the list it receives.) */
export function middleValue(rain: number[]): number {
  rain.sort((a, b) => a - b);
  return rain[Math.floor(rain.length / 2)];
}

/** The middle value of the list, once sorted. Precondition: the list isn't empty. */
export function middleValueOfCopy(rain: readonly number[]): number {
  const sorted = [...rain].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export interface Level {
  readonly width: number;
  readonly height: number;
  readonly walls: readonly Position[];
  readonly boxes: readonly Position[];
  readonly targets: readonly Position[];
  readonly player: Position;
}

export const level: Level = {
  width: 5,
  height: 3,
  walls: [{ x: 2, y: 0 }, { x: 2, y: 2 }],
  boxes: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
  targets: [{ x: 3, y: 1 }, { x: 4, y: 2 }],
  player: { x: 0, y: 1 },
};

/** Whether `p` is one of the positions of the list. */
export function isIn(ps: readonly Position[], p: Position): boolean {
  return ps.some((q) => samePosition(q, p));
}

/** Whether the player or a box could step onto `p`: there's no wall and no box there. */
export function isFree(level: Level, p: Position): boolean {
  return !isIn(level.walls, p) && !isIn(level.boxes, p);
}

/** The symbol of position `p`: # wall, $ box, . target, * box on a target. */
function symbolAt(level: Level, p: Position): string {
  if (isIn(level.walls, p)) return "#";
  const box = isIn(level.boxes, p);
  const target = isIn(level.targets, p);
  if (box && target) return "*";
  if (box) return "$";
  if (target) return ".";
  return "";
}

/** The level as text: a grid of symbols, with the cursor where the player stands. */
export function drawLevel(level: Level): string {
  const empty = gridOf(level.width, level.height, "");
  const symbols = map(empty, (_, p) => symbolAt(level, p));
  return gridToText(withCursor(symbols, level.player), (s) => s);
}
