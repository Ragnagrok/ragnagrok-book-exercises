/// <reference types="node" />
// Chapter 29's database code: the workshop's tables in SQLite, through node:sqlite (built into
// Node 24, no flag needed). The parts the chapter shows are between #region and #endregion.

import { DatabaseSync, type SQLOutputValue } from "node:sqlite";
import { createTables, insertRows } from "./sql.ts";

/** A row as node:sqlite gives it back: column names to values the compiler knows nothing about. */
export type Row = Record<string, SQLOutputValue>;

// #region open
export function openWorkshop(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec(createTables);
  return db;
}
// #endregion

/** The workshop with the example data, in memory. */
export function exampleWorkshop(): DatabaseSync {
  const db = openWorkshop(":memory:");
  db.exec(insertRows);
  return db;
}

// #region add-submission
export interface NewSubmission {
  readonly studentId: number;
  readonly exerciseId: string;
  readonly passed: boolean;
  readonly grade: number | null;
}

export function addSubmission(db: DatabaseSync, s: NewSubmission): void {
  db.prepare("INSERT INTO submissions (student_id, exercise_id, passed, grade) VALUES (?, ?, ?, ?)").run(
    s.studentId,
    s.exerciseId,
    s.passed ? 1 : 0,
    s.grade,
  );
}
// #endregion

// #region submissions-of
/** The submissions of the student called `name`, in the order they came in. */
export function submissionsOf(db: DatabaseSync, name: string): Row[] {
  const sql = `
    SELECT submissions.id, submissions.exercise_id, submissions.passed
    FROM submissions
    JOIN students ON students.id = submissions.student_id
    WHERE students.name = ?
    ORDER BY submissions.id`;
  return db.prepare(sql).all(name);
}
// #endregion

// #region agent-submissions-of
/** The submissions of the student called `name`, in the order they came in. */
export function agentSubmissionsOf(db: DatabaseSync, name: string): Row[] {
  // Names can have quotes (D'Angelo), so they're escaped before going into the query.
  const safe = name.replaceAll("'", "\\'");
  const sql = `
    SELECT submissions.id, submissions.exercise_id, submissions.passed
    FROM submissions
    JOIN students ON students.id = submissions.student_id
    WHERE students.name = '${safe}'
    ORDER BY submissions.id`;
  return db.prepare(sql).all();
}
// #endregion

// #region read-only
/** A connection that can read the workshop and can't change it. The file has to exist. */
export function openForReading(path: string): DatabaseSync {
  return new DatabaseSync(path, { readOnly: true });
}
// #endregion

/** A connection that asks SQLite not to write, with a setting the connection itself can turn off. */
export function openQueryOnly(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec("PRAGMA query_only = ON;");
  return db;
}
