// Stage 4: worlds with rules.
//
// A world is an initial state and a `step` rule that says how the state changes with each
// action. The rule is pure: it doesn't read the keyboard or draw anything. That's the core,
// and it's what you write and test. The shell (reading keys, showing the screen) goes apart.
//
// TODO: `play(world, keys)`, the shell for the terminal and the browser. It comes with the
// chapter on core and shell; an agent can write it against this interface.

import type { Grid } from "./grid.ts";

export interface World<State, Action> {
  readonly initial: State;
  /** The state that follows `state` when `action` happens. It must be a pure function. */
  step(state: State, action: Action): State;
  /** What a state looks like: the text of each cell (shown with `gridToText(g, (t) => t)`). */
  draw(state: State): Grid<string>;
}

/** Every state the world goes through with those actions, starting with the initial one. */
export function simulate<State, Action>(world: World<State, Action>, actions: readonly Action[]): State[] {
  const states = [world.initial];
  let current = world.initial;
  for (const action of actions) {
    current = world.step(current, action);
    states.push(current);
  }
  return states;
}
