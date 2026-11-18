// Chapter 24: the two changes that make the reproduction pass, as edits on src/chart.ts. The
// first is the one-line fix. The second is what an agent delivered: the same fix, and,
// "while it was at it", a drawBar that no longer fails when a bar doesn't fit.
// ejercicios/cap24-depurar/02-ya-que-estaba is these two files (a test checks it).

import { replaceOnce } from "./lab.ts";

/** The one-line fix: the condition the tidy-up dropped goes back. */
export function oneLineFix(chart: string): string {
  return replaceOnce(chart, "  return datum(c) === maximum;", "  return maximum > 0 && datum(c) === maximum;");
}

/** The same fix, plus a "defensive" drawBar, and a line in the README that says so. */
export function whileIWasAtIt(chart: string): string {
  let text = oneLineFix(chart);
  text = replaceOnce(text, 'import { requires, type Cursor } from "rune";', 'import type { Cursor } from "rune";');
  text = replaceOnce(
    text,
    "  requires(height <= room, `a bar of ${height} doesn't fit: there are ${room} cells above`);\n  for (let i = 0; i < height; i++) {\n    c.move(\"north\");\n    c.put(\"blue\");\n  }\n  for (let i = 0; i < height; i++) {",
    "  // Defensive: draw only what fits, so that drawBar never fails.\n  const fitting = Math.min(height, room);\n  for (let i = 0; i < fitting; i++) {\n    c.move(\"north\");\n    c.put(\"blue\");\n  }\n  for (let i = 0; i < fitting; i++) {",
  );
  return text;
}

export const readmeLine = "\nA bar that doesn't fit is drawn up to the edge of the grid.\n";
