// Chapter 18's ticket dispenser. Every ```ts id=…``` block of libro/18-objetos.md is a verbatim
// piece of a file of this folder (objetos.test.ts checks it).
import { requires } from "rune";

/** A ticket dispenser, like the one at the bakery: take a number and wait to be called. */
export class TicketMachine {
  readonly place: string;
  #issued = 0;
  #called = 0;

  constructor(place: string) {
    requires(place !== "", "a ticket machine needs the name of its place");
    this.place = place;
  }

  /** Gives the next ticket: 1, 2, 3… */
  take(): number {
    this.#issued = this.#issued + 1;
    return this.#issued;
  }

  /** Gives `n` tickets in a row, for a group. Precondition: `n` is at least 1. */
  takeMany(n: number): number[] {
    requires(Number.isInteger(n) && n >= 1, `a group takes at least 1 ticket, not ${n}`);
    const tickets: number[] = [];
    for (let i = 0; i < n; i++) {
      tickets.push(this.take());
    }
    return tickets;
  }

  /** Calls the next ticket and says which one it is. Precondition: somebody is waiting. */
  call(): number {
    requires(this.waiting() > 0, "nobody is waiting");
    this.#called = this.#called + 1;
    return this.#called;
  }

  /** How many tickets were given and not called yet. */
  waiting(): number {
    return this.#issued - this.#called;
  }
}
