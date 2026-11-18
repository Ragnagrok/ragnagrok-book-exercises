// Chapter 31: Sokoban's core. Everything here is pure: it reads no keys and draws nothing.
// The shell (shell.ts) is what an agent wrote on top of this, and it only calls `world`.
// Every ```ts id=…``` block of chapter 31 is a verbatim piece of this file or of the others in this folder.

import { at, gridOf, gridToText, map, neighborIn, positions, update, withCursor, type Direction, type Grid, type Position, type World } from "rune";

/** A cell of the level. A box can only be on the floor: on a wall there is nowhere to put it. */
export type Cell =
  | { readonly kind: "wall" }
  | { readonly kind: "floor"; readonly target: boolean; readonly box: boolean };

/** The whole state of the game: the level, with the cursor where the player stands. */
export type State = Grid<Cell>;

/** What the player can do: take a step towards a direction. */
export type Action = Direction;

/** Whether the player or a box can step onto `p`: it's floor and there's no box on it. */
export function isFree(s: State, p: Position): boolean {
  const cell = at(s, p);
  return cell.kind === "floor" && !cell.box;
}

/** The same level, with the box that was at `from` now at `to`. Targets stay where they were. */
function moveBox(s: State, from: Position, to: Position): State {
  const taken = update(s, from, (c) => (c.kind === "floor" ? { ...c, box: false } : c));
  return update(taken, to, (c) => (c.kind === "floor" ? { ...c, box: true } : c));
}

/**
 * The state after the player tries to step towards `d`. If there's a wall or the edge of the
 * grid, nothing changes. If there's a box, the player pushes it one cell, but only if that cell
 * is free: a box never pushes another box.
 */
export function step(s: State, d: Action): State {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  const cell = at(s, next);
  switch (cell.kind) {
    case "wall":
      return s;
    case "floor": {
      if (!cell.box) return withCursor(s, next);
      const beyond = neighborIn(s, next, d);
      if (beyond === undefined || !isFree(s, beyond)) return s;
      return withCursor(moveBox(s, next, beyond), next);
    }
  }
}

/** Whether the level is solved: no box is off a target. */
export function won(s: State): boolean {
  return positions(s).every((p) => {
    const cell = at(s, p);
    return cell.kind === "wall" || !cell.box || cell.target;
  });
}

/** The symbol of a cell, in the usual notation for Sokoban levels. The player is the cursor. */
export function symbol(cell: Cell): string {
  switch (cell.kind) {
    case "wall":
      return "#";
    case "floor":
      if (cell.box) return cell.target ? "*" : "$";
      return cell.target ? "." : "";
  }
}

/** Sokoban as a Rune world: an initial state, the rule, and how a state looks. */
export function sokoban(initial: State): World<State, Action> {
  return { initial, step, draw: (s) => map(s, symbol) };
}

/** A state as text, the way the chapter shows it. */
export function show(s: State): string {
  return gridToText(map(s, symbol), (t) => t);
}

// ---------------------------------------------------------------------------------------------
// Reading levels.

/** What reading a level gives: the state, or the reason the text isn't a level. */
export type Parsed =
  | { readonly kind: "level"; readonly state: State }
  | { readonly kind: "invalid"; readonly reason: string };

const floor: Cell = { kind: "floor", target: false, box: false };

/** The cell a character describes, and whether the player stands on it. */
function cellOf(ch: string): { readonly cell: Cell; readonly player: boolean } | undefined {
  switch (ch) {
    case "#":
      return { cell: { kind: "wall" }, player: false };
    case " ":
      return { cell: floor, player: false };
    case ".":
      return { cell: { kind: "floor", target: true, box: false }, player: false };
    case "$":
      return { cell: { kind: "floor", target: false, box: true }, player: false };
    case "*":
      return { cell: { kind: "floor", target: true, box: true }, player: false };
    case "@":
      return { cell: floor, player: true };
    case "+":
      return { cell: { kind: "floor", target: true, box: false }, player: true };
    default:
      return undefined;
  }
}

/**
 * Reads a level written in the usual notation: # wall, space floor, . target, $ box, * box on a
 * target, @ player, + player on a target. The first line is the northernmost row; shorter
 * lines are completed with floor. It rejects texts that aren't a level: an unknown character,
 * no player or more than one, no box, or a different number of boxes and targets.
 */
export function parseLevel(text: string): Parsed {
  const lines = withoutEmptyEnds(text.split("\n"));
  if (lines.length === 0) return { kind: "invalid", reason: "the text has no rows" };
  const width = Math.max(...lines.map((l) => l.length));
  const height = lines.length;
  let s: State = gridOf(width, height, floor);
  const players: Position[] = [];
  for (const [i, line] of lines.entries()) {
    const y = height - 1 - i;
    for (const [x, ch] of [...line].entries()) {
      const read = cellOf(ch);
      if (read === undefined) return { kind: "invalid", reason: `unknown character "${ch}" at (${x}, ${y})` };
      s = update(s, { x, y }, () => read.cell);
      if (read.player) players.push({ x, y });
    }
  }
  const [player] = players;
  if (player === undefined || players.length > 1) {
    return { kind: "invalid", reason: `there must be exactly one player, and there are ${players.length}` };
  }
  const boxes = count(s, (c) => c.kind === "floor" && c.box);
  const targets = count(s, (c) => c.kind === "floor" && c.target);
  if (boxes === 0) return { kind: "invalid", reason: "there are no boxes" };
  if (boxes !== targets) return { kind: "invalid", reason: `there are ${boxes} boxes and ${targets} targets` };
  return { kind: "level", state: withCursor(s, player) };
}

/** The lines without the empty ones at the start and at the end. A row of spaces is floor, and stays. */
function withoutEmptyEnds(lines: readonly string[]): string[] {
  let first = 0;
  let last = lines.length;
  while (first < last && lines[first] === "") first++;
  while (last > first && lines[last - 1] === "") last--;
  return lines.slice(first, last);
}

/** How many cells of the level satisfy `test`. */
export function count(s: State, test: (c: Cell) => boolean): number {
  return positions(s).filter((p) => test(at(s, p))).length;
}

/** The level written back in the notation `parseLevel` reads. The way back of the round trip. */
export function levelToText(s: State): string {
  const lines: string[] = [];
  for (let y = s.height - 1; y >= 0; y--) {
    let line = "";
    for (let x = 0; x < s.width; x++) {
      const cell = at(s, { x, y });
      const player = s.cursor.x === x && s.cursor.y === y;
      if (player) line += cell.kind === "floor" && cell.target ? "+" : "@";
      else line += symbol(cell) === "" ? " " : symbol(cell);
    }
    lines.push(line);
  }
  return lines.join("\n");
}
