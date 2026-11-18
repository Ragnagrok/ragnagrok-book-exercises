// What an agent answered when we asked it for the chapter's TicketMachine. It has a deliberate
// mistake. Its comment says it was tested: take, take, take, call gives 1 and leaves 2 waiting.
import { requires } from "rune";

/** A ticket dispenser, like the one at the bakery: take a number and wait to be called. */
export class TicketMachine {
  readonly place: string;
  // The counters belong to the class: there's one dispenser of numbers, however many
  // ticket machines get built.
  static #issued = 0;
  static #called = 0;

  constructor(place: string) {
    requires(place !== "", "a ticket machine needs the name of its place");
    this.place = place;
  }

  /** Gives the next ticket: 1, 2, 3… Each ticket machine has its own numbers. */
  take(): number {
    TicketMachine.#issued = TicketMachine.#issued + 1;
    return TicketMachine.#issued;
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
    TicketMachine.#called = TicketMachine.#called + 1;
    return TicketMachine.#called;
  }

  /** How many tickets were given and not called yet. */
  waiting(): number {
    return TicketMachine.#issued - TicketMachine.#called;
  }
}
