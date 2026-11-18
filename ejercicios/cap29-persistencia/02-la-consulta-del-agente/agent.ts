// What an agent answered when we asked it for the query of the submissions page. It has a
// deliberate mistake: the exercise is to find it (see enunciado.md, "Revisar al agente").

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
 * Builds the query for the submissions page. Every filter is safe: the exercise and `passed` go
 * as parameters, and the name is escaped, because names can have quotes (D'Angelo).
 * Tested with Lucía, with Lucía + walk and with Mateo + passed: all three give the right rows.
 */
export function findSubmissions(filter: Filter): Query {
  const conditions: string[] = [];
  const params: (string | number)[] = [];
  if (filter.student !== undefined) {
    const safe = filter.student.replaceAll("'", "\\'");
    conditions.push(`students.name = '${safe}'`);
  }
  if (filter.exercise !== undefined) {
    conditions.push("submissions.exercise_id = ?");
    params.push(filter.exercise);
  }
  if (filter.passed !== undefined) {
    conditions.push("submissions.passed = ?");
    params.push(filter.passed ? 1 : 0);
  }
  const where = conditions.length === 0 ? "" : `WHERE ${conditions.join(" AND ")}`;
  const sql = `SELECT submissions.id, students.name, submissions.exercise_id, submissions.passed
FROM submissions
JOIN students ON students.id = submissions.student_id
${where}
ORDER BY submissions.id`;
  return { sql, params };
}
