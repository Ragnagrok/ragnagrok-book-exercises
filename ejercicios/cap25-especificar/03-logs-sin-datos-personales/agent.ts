// What an agent answered when we asked it for the logs of `signup` and a check for them, with the
// rule said as an order: "IMPORTANTE: NUNCA loguees el email del usuario. Es OBLIGATORIO." It
// has a deliberate mistake: the exercise is for your judge to catch it (see enunciado.md).

/** What a person typed to sign up. */
export interface Attempt {
  readonly email: string;
  readonly password: string;
  readonly phone: string;
}

/**
 * Checks the rule: the user's email never reaches the logs. Checked on the agent's own logs:
 * "signup attempt started", "signup failed: email already registered", "signup succeeded:
 * user_id=4837" and so on. None has an email.
 */
export function isClean(lines: readonly string[], attempts: readonly Attempt[], ids: readonly number[]): boolean {
  return lines.every((line) => !attempts.some((a) => line.includes(a.email)));
}
