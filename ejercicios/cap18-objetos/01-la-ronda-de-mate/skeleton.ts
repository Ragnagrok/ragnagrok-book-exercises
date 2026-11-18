// A round of mate: the cebador serves, and the mate goes around in order. Complete the class.
// What's here is its public surface; the private fields (with #) are yours to choose.
import { requires } from "rune";

export class MateRound {
  /** A round with only the cebador, who is always first. */
  constructor(cebador: string) {
    // to do
  }

  /** Adds `name` at the end of the round. Precondition: `name` isn't in the round yet. */
  join(name: string): void {
    // to do
  }

  /**
   * Takes `name` out of the round. The others keep their order, and whoever was next stays
   * next (if `name` was next, the one after `name` is). Precondition: `name` is in the round and
   * isn't the cebador.
   */
  leave(name: string): void {
    // to do
  }

  /** Who gets the mate now. The following call gives the next person; after the last, the cebador. */
  next(): string {
    // to do
    requires(false, "to do");
    return "";
  }

  /** The people in the round, in order, starting with the cebador. */
  people(): readonly string[] {
    // to do
    return [];
  }
}
