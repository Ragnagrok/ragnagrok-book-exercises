// espera: eslint @typescript-eslint/consistent-type-assertions
// Section 20.4, mistake 4: a value from outside, forced into a status. Under strict the compiler
// accepts it, and the program carries on with `undefined` (ejemplos/cap20/filtro.test.ts runs it).
// From github.com/Ragnagrok/a-filter-you-cant-turn-off, cases/4-forced-conversion/escape.ts.
type Status = "available" | "sold" | "expired";

const labels: Record<Status, string> = {
  available: "Available",
  sold: "Sold",
  expired: "Expired",
};

function fromWire(body: string): Status {
  return JSON.parse(body) as Status;
}

export const label = `label: ${labels[fromWire('"lost"')]}`;
