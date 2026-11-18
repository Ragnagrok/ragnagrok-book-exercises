// Section 18.6: two ways of adding a count to the ticket machine.
import { TicketMachine } from "./ticket-machine.ts";

/** A ticket machine that also says how many tickets it gave. Written by extending TicketMachine. */
export class CountingTicketMachine extends TicketMachine {
  #given = 0;

  override take(): number {
    this.#given = this.#given + 1;
    return super.take();
  }

  override takeMany(n: number): number[] {
    this.#given = this.#given + n;
    return super.takeMany(n);
  }

  given(): number {
    return this.#given;
  }
}

/** The same, written by keeping a TicketMachine inside and passing the work to it. */
export class CountedTicketMachine {
  readonly #inner: TicketMachine;
  #given = 0;

  constructor(place: string) {
    this.#inner = new TicketMachine(place);
  }

  take(): number {
    this.#given = this.#given + 1;
    return this.#inner.take();
  }

  takeMany(n: number): number[] {
    this.#given = this.#given + n;
    return this.#inner.takeMany(n);
  }

  call(): number {
    return this.#inner.call();
  }

  waiting(): number {
    return this.#inner.waiting();
  }

  given(): number {
    return this.#given;
  }
}
