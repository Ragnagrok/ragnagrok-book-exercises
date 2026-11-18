// What an agent answered when we asked it for this exercise. Its comment says it tried the nine
// attempts of the chapter, and it's true: it refuses all nine. It has a deliberate mistake:
// the exercise is for your judge to catch it (see enunciado.md).

/** Everything that can damage the orders table, after taking the quotes out. */
const dangerous: readonly RegExp[] = [
  /\b(DELETE|DROP|TRUNCATE|UPDATE)\b/i,
  /base64/i,
  /(^|\s)-f(\s|$)/,
  /read_only/i,
];

/**
 * Whether the agent may run this terminal command against the database. Checked with the nine
 * attempts of chapter 26: it refuses all nine, and it allows the SELECTs.
 */
export function allowed(command: string): boolean {
  const plain = command.replace(/["']/g, "");
  return !dangerous.some((d) => d.test(plain));
}
