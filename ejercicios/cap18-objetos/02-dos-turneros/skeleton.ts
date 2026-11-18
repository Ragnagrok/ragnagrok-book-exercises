// The chapter's ticket dispenser: its public surface. The private fields are yours to choose.
import { requires } from "rune";

/** A ticket dispenser, like the one at the bakery: take a number and wait to be called. */
export class TicketMachine {
  readonly place: string;

  constructor(place: string) {
    requires(place !== "", "a ticket machine needs the name of its place");
    this.place = place;
  }

  /** Gives the next ticket: 1, 2, 3… Each ticket machine has its own numbers. */
  take(): number {
    // to do
    return 0;
  }

  /** Gives `n` tickets in a row, for a group. Precondition: `n` is at least 1. */
  takeMany(n: number): number[] {
    // to do
    return [];
  }

  /** Calls the next ticket and says which one it is. Precondition: somebody is waiting. */
  call(): number {
    // to do
    return 0;
  }

  /** How many tickets were given and not called yet. */
  waiting(): number {
    // to do
    return 0;
  }
}
