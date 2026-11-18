/** A query ready for `db.prepare(sql).all(...params)`: the text, and the values that go in its `?`. */
export interface Query {
  readonly sql: string;
  readonly params: readonly (string | number)[];
}

/** The filters of the submissions page. Each one is optional: the ones not given don't filter. */
export interface Filter {
  readonly student?: string;
  readonly exercise?: string;
  readonly passed?: boolean;
}

/**
 * Builds the query for the submissions page: the id, the student's name, the exercise and whether
 * it passed, of the submissions that match every given filter, ordered by id. `student` is the
 * exact name; `exercise`, the exact id; `passed` is stored as 1 or 0.
 *
 * The filters come from what someone typed in a form. Whatever they typed, the text of the
 * query (`sql`) depends only on which filters were given, never on their values: the values
 * travel in `params`, one for each `?`, in order.
 */
export function findSubmissions(filter: Filter): Query {
  // to do
  return { sql: "", params: [] };
}
