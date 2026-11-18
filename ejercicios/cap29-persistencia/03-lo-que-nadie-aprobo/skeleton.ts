/**
 * The request you'll hand to an agent:
 *
 *   Write the SQL query that lists the exercises nobody passed yet: the id of every exercise
 *   of the `exercises` table that has no submission with `passed = 1`, including the ones
 *   nobody handed in. Each id once, sorted by id.
 *
 * Before the agent writes anything, you write the examples. Each one gives a small
 * `exercises` table (its ids), a small `submissions` table (which exercise, and whether it
 * passed) and the list of ids the query has to give.
 *
 * Precondition of every example: the ids of `exercises` don't repeat, and every submission is
 * of an exercise that is in `exercises` (the foreign key).
 */
export interface SubmissionRow {
  readonly exercise: string;
  readonly passed: boolean;
}

export interface Example {
  readonly exercises: readonly string[];
  readonly submissions: readonly SubmissionRow[];
  readonly expected: readonly string[];
}

/** Your examples for the query. */
export const examples: readonly Example[] = [
  // to do
];
