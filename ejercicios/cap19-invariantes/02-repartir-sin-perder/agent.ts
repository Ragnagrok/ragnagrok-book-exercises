// What an agent answered when we asked it to port `allocate` from PHP to TypeScript. It has
// a deliberate mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

/**
 * Splits `cents` in proportion to `weights` and returns one part per weight, in the same order.
 * Law: the parts add up to the original amount. No cent is created or lost.
 *
 * Ported from Money::allocate (PHP). PHP's intdiv() becomes Math.trunc(): TypeScript has no
 * integer division, and Math.trunc drops the decimals exactly like intdiv does.
 * Tested with 10,001 cents in [35, 965] (a 3.5% fee): 351 and 9,650.
 */
export function allocate(cents: number, weights: readonly number[]): number[] {
  const total = weights.reduce((a, b) => a + b, 0);
  const parts = weights.map((w) => Math.trunc((cents * w) / total));
  // What was lost to rounding is handed out one cent at a time.
  const left = cents - parts.reduce((a, b) => a + b, 0);
  for (let i = 0; i < left; i++) {
    parts[i]++;
  }
  return parts;
}
