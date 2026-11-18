// Section 18.4: `private` is checked by the compiler, and the compiler leaves a door open.
export class SoftTicketMachine {
  private issued = 0;

  take(): number {
    this.issued = this.issued + 1;
    return this.issued;
  }
}

/** What an agent wrote "to restore the counter after a restart". It compiles. */
export function restore(t: SoftTicketMachine, last: number): void {
  t["issued"] = last;
}
