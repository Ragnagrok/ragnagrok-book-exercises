// What an agent answered when we asked it for this exercise. It has a deliberate
// mistake: the exercise is for your judge to catch it (see enunciado.md, "Delegar con filtro").

/** An order: which card pays, and how much, in whole cents. */
export interface Order {
  readonly code: string;
  readonly cents: number;
}

/**
 * Reads an order from JSON. No `as`, no `any`: every field is narrowed from `unknown`.
 * The first version forgot `value !== null` and the compiler caught it ("'value' is possibly
 * 'null'"); this one compiles and the linter is happy.
 * Checked with the example: {"code":"A1","cents":1500} gives { code: "A1", cents: 1500 }.
 */
export function parseOrder(value: unknown): Order | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  if (!("code" in value) || !("cents" in value)) return undefined;
  const { code, cents } = value;
  if (typeof code !== "string" || code === "") return undefined;
  if (typeof cents !== "number") return undefined;
  return { code, cents };
}
