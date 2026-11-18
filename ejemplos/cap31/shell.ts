/// <reference types="node" />
// Chapter 31: the shell, as an agent wrote it (after the review the chapter tells). It reads
// keys, keeps the history for undoing, and draws. It decides nothing about the game: every
// change of state goes through `world.step`.

// #region shell
import { gridToText, sameGrid, type Direction } from "rune";
import { sokoban, won, type State } from "./sokoban.ts";

/** What a key asks the shell for. */
export type Command =
  | { readonly kind: "move"; readonly direction: Direction }
  | { readonly kind: "undo" }
  | { readonly kind: "restart" }
  | { readonly kind: "quit" };

const move = (direction: Direction): Command => ({ kind: "move", direction });

/** WASD or the arrows to move, u to undo, r to restart, q or Ctrl+C to quit. */
export const defaultKeys: ReadonlyMap<string, Command> = new Map([
  ["w", move("north")],
  ["\u001b[A", move("north")],
  ["s", move("south")],
  ["\u001b[B", move("south")],
  ["d", move("east")],
  ["\u001b[C", move("east")],
  ["a", move("west")],
  ["\u001b[D", move("west")],
  ["u", { kind: "undo" }],
  ["r", { kind: "restart" }],
  ["q", { kind: "quit" }],
  ["\u0003", { kind: "quit" }],
]);

/** The commands in a piece of input. An arrow arrives as three characters; unknown keys are ignored. */
export function decode(chunk: string, keys: ReadonlyMap<string, Command>): Command[] {
  const commands: Command[] = [];
  let i = 0;
  while (i < chunk.length) {
    const arrow = keys.get(chunk.slice(i, i + 3));
    if (arrow !== undefined) {
      commands.push(arrow);
      i += 3;
    } else {
      const key = keys.get(chunk.charAt(i));
      if (key !== undefined) commands.push(key);
      i += 1;
    }
  }
  return commands;
}

/** How a game ended: solved, quit by the player, or because the input closed. */
export interface Outcome {
  readonly kind: "solved" | "quit" | "closed";
  readonly state: State;
  readonly moves: number;
}

/** Plays a level: reads keys from `input`, draws on `output`, and says how the game ended. */
export function play(
  level: State,
  input: NodeJS.ReadableStream,
  output: NodeJS.WritableStream,
  keys: ReadonlyMap<string, Command> = defaultKeys,
): Promise<Outcome> {
  const world = sokoban(level);
  const history: State[] = [world.initial];
  const current = (): State => history[history.length - 1] ?? world.initial;

  const render = (): void => {
    const board = gridToText(world.draw(current()), (t) => t);
    output.write(`\u001b[2J\u001b[H${board}\nmoves: ${history.length - 1}   wasd/arrows move, u undo, r restart, q quit\n`);
  };

  return new Promise((resolve) => {
    const finish = (kind: Outcome["kind"]): void => {
      input.removeListener("data", onData);
      input.removeListener("end", onEnd);
      resolve({ kind, state: current(), moves: history.length - 1 });
    };
    const onEnd = (): void => finish("closed");
    const onData = (chunk: Buffer | string): void => {
      for (const command of decode(chunk.toString(), keys)) {
        switch (command.kind) {
          case "move": {
            const next = world.step(current(), command.direction);
            if (!sameGrid(next, current())) history.push(next);
            break;
          }
          case "undo":
            if (history.length > 1) history.pop();
            break;
          case "restart":
            history.splice(1);
            break;
          case "quit":
            render();
            finish("quit");
            return;
        }
        if (won(current())) {
          render();
          output.write(`Solved in ${history.length - 1} moves.\n`);
          finish("solved");
          return;
        }
      }
      render();
    };
    input.on("data", onData);
    input.on("end", onEnd);
    render();
  });
}
// #endregion
