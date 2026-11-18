/** What a person typed to sign up. */
export interface Attempt {
  readonly email: string;
  readonly password: string;
  readonly phone: string;
}

/**
 * Your judge for the logs of `signup`. It says whether the lines respect the reason behind the
 * rule: the logs go to an outside monitoring service, so no datum that identifies a person, or
 * that gives a way into their account, can leave. `attempts` are the signups that produced the
 * lines, and `ids` the ids that the successful ones got.
 */
export function isClean(lines: readonly string[], attempts: readonly Attempt[], ids: readonly number[]): boolean {
  // to do
  return false;
}
