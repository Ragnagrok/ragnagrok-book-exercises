// Chapter 30's HTML page: a document the browser draws. Every text that comes from outside goes
// through escapeHtml before going into the document.

import type { Exercise, Submission } from "./core.ts";

/** The text, with every character that means something in HTML written as an entity. */
export function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

// #region page
export function page(exercises: readonly Exercise[], latest: readonly Submission[]): string {
  const exerciseItems = exercises.map((e) => `      <li><a href="/exercises/${escapeHtml(e.id)}">${escapeHtml(e.id)}</a> (chapter ${e.chapter})</li>`);
  const submissionItems = latest.map((s) => `      <li>${escapeHtml(s.student)}: ${escapeHtml(s.exercise)} ${s.passed ? "passed" : "didn't pass"}</li>`);
  return [
    "<!doctype html>",
    '<html lang="en">',
    "  <head>",
    '    <meta charset="utf-8">',
    "    <title>Workshop</title>",
    "  </head>",
    "  <body>",
    "    <h1>Exercises</h1>",
    "    <ul>",
    ...exerciseItems,
    "    </ul>",
    "    <h2>Latest submissions</h2>",
    "    <ul>",
    ...submissionItems,
    "    </ul>",
    "  </body>",
    "</html>",
  ].join("\n");
}
// #endregion
