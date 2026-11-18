// espera: eslint @typescript-eslint/no-unsafe-return
// Section 20.3: the same forced conversion without writing `as` or `any`. JSON.parse returns
// `any`, and `any` fits wherever it's put. The compiler accepts it; the linter sees the `any`.
type Status = "available" | "sold" | "expired";

export function fromWire(body: string): Status {
  return JSON.parse(body);
}
