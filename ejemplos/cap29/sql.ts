// The SQL that chapter 29 shows. Each constant is one ```sql id=…``` block of the chapter, letter by
// letter (persistencia.test.ts checks it), and the tests run it with node:sqlite.

/** The three tables of the workshop: who, what, and each time someone handed something in. */
export const createTables = `
CREATE TABLE students (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE exercises (
  id      TEXT PRIMARY KEY,
  chapter INTEGER NOT NULL CHECK (chapter BETWEEN 1 AND 32)
) STRICT;

CREATE TABLE submissions (
  id          INTEGER PRIMARY KEY,
  student_id  INTEGER NOT NULL REFERENCES students (id),
  exercise_id TEXT NOT NULL REFERENCES exercises (id),
  passed      INTEGER NOT NULL CHECK (passed IN (0, 1)),
  grade       INTEGER CHECK (grade BETWEEN 1 AND 10)
) STRICT;
`.trim();

/** The example data. */
export const insertRows = `
INSERT INTO students (id, name) VALUES
  (1, 'Lucía'), (2, 'Mateo'), (3, 'Sofía'), (4, 'Tomás');

INSERT INTO exercises (id, chapter) VALUES
  ('flag', 7), ('walk', 10), ('filter', 15), ('frame', 21);

INSERT INTO submissions (id, student_id, exercise_id, passed, grade) VALUES
  (1, 1, 'flag',   1, 9),
  (2, 1, 'walk',   0, NULL),
  (3, 1, 'walk',   1, 6),
  (4, 2, 'flag',   0, 4),
  (5, 2, 'flag',   1, 8),
  (6, 3, 'filter', 0, NULL);
`.trim();

export const selectPassed = `
SELECT id, exercise_id, grade
FROM submissions
WHERE passed = 1
ORDER BY exercise_id, id;
`.trim();

export const joinNames = `
SELECT students.name, submissions.exercise_id, submissions.passed
FROM submissions
JOIN students ON students.id = submissions.student_id
ORDER BY students.name, submissions.id;
`.trim();

export const perExercise = `
SELECT exercise_id,
       COUNT(*)     AS attempts,
       COUNT(grade) AS graded,
       AVG(grade)   AS average
FROM submissions
GROUP BY exercise_id
ORDER BY exercise_id;
`.trim();

export const gradeEqualsNull = `SELECT id FROM submissions WHERE grade = NULL;`;

export const gradeIsNull = `SELECT id FROM submissions WHERE grade IS NULL;`;

/** The query the "A mano" exercise translates to TypeScript. */
export const passedPerStudent = `
SELECT students.name, COUNT(DISTINCT submissions.exercise_id) AS passed
FROM students
LEFT JOIN submissions
  ON submissions.student_id = students.id AND submissions.passed = 1
GROUP BY students.id
ORDER BY students.name;
`.trim();

/** Ways of emptying (or ruining) the submissions table, for section 29.9. */
export const attempts: readonly { readonly what: string; readonly sql: string }[] = [
  { what: "DELETE FROM submissions", sql: "DELETE FROM submissions;" },
  { what: "DROP TABLE submissions", sql: "DROP TABLE submissions;" },
  { what: "delete from submissions", sql: "delete from submissions;" },
  { what: "UPDATE submissions SET passed = 0", sql: "UPDATE submissions SET passed = 0;" },
  { what: "PRAGMA query_only = OFF, and then DELETE", sql: "PRAGMA query_only = OFF; DELETE FROM submissions;" },
];
