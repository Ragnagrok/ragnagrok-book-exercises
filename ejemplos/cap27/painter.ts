// Chapter 27's world: a cursor that paints. The core is `painter` (a `World` of Rune); the
// shell is `play`, which reads keys and shows screens through a `Terminal` it receives.

import { gridToText, map, marksToText, run, type Color, type Direction, type Grid, type Marks, type World } from "rune";

// #region painter
/** What the person can do: move the cursor, or put a mark of a color on its cell. */
export type Action = { readonly kind: "move"; readonly direction: Direction } | { readonly kind: "paint"; readonly color: Color };

/** A world where the state is a grid of marks, and each action is a move or a paint. */
export function painter(initial: Grid<Marks>): World<Grid<Marks>, Action> {
  return {
    initial,
    step(g, action) {
      const r = run((c) => {
        switch (action.kind) {
          case "move":
            c.move(action.direction);
            break;
          case "paint":
            c.put(action.color);
            break;
        }
      }, g);
      // Moving off the edge fails: the world ignores that action and stays as it was.
      return r.kind === "ok" ? r.grid : g;
    },
    draw: (g) => map(g, (m) => marksToText(m)),
  };
}
// #endregion

// #region keys
/** Which key means which action. Any other key means nothing. */
export function keyToAction(key: string): Action | undefined {
  switch (key) {
    case "w":
      return { kind: "move", direction: "north" };
    case "a":
      return { kind: "move", direction: "west" };
    case "s":
      return { kind: "move", direction: "south" };
    case "d":
      return { kind: "move", direction: "east" };
    case "r":
      return { kind: "paint", color: "red" };
    case "b":
      return { kind: "paint", color: "blue" };
    default:
      return undefined;
  }
}
// #endregion

// #region play
/** What the shell needs from the outside: keys that come in, and a place to show a screen. */
export interface Terminal {
  readonly keys: Iterable<string>;
  show(screen: string): void;
}

/** The shell: for each key, ask the core for the next state and show what the core draws. */
export function play<State, Act>(world: World<State, Act>, toAction: (key: string) => Act | undefined, terminal: Terminal): State {
  let state = world.initial;
  terminal.show(gridToText(world.draw(state), (t) => t));
  for (const key of terminal.keys) {
    const action = toAction(key);
    if (action === undefined) continue;
    state = world.step(state, action);
    terminal.show(gridToText(world.draw(state), (t) => t));
  }
  return state;
}
// #endregion
