// The grid as text: to read it in the terminal, to write tests by hand, and for an agent to
// read. ASCII characters only.
//
//       +------+------+------+
//     2 |      |      |      |
//     1 |      | R2   |      |
//     0 | @    |      | B3G1 |
//       +------+------+------+
//         0      1      2
//
// Each cell lists its marks with a letter and a count: B (blue), K (black, as in CMYK),
// R (red), G (green), always in that order. `@` shows where the cursor is. The top row is
// the northernmost one.

import { Failure, colors, samePosition, type Color, type Position } from "./basics.ts";
import { at, map, positions, type Grid } from "./grid.ts";
import { noMarks, type Marks } from "./cursor.ts";

const letter: Record<Color, string> = { blue: "B", black: "K", red: "R", green: "G" };

/** The marks of a cell as text: "B3G1", or "" if there are none. */
export function marksToText(m: Marks): string {
  return colors.map((c) => (m[c] > 0 ? `${letter[c]}${m[c]}` : "")).join("");
}

/**
 * Any grid as text, with a drawing per cell and `@` where the cursor is.
 * `cell` says what to write in each one; it's best kept short.
 */
export function gridToText<T>(g: Grid<T>, cell: (content: T, p: Position) => string): string {
  const texts = map(g, (content, p) => {
    const text = cell(content, p);
    if (!samePosition(p, g.cursor)) return text;
    return text === "" ? "@" : `@ ${text}`;
  });
  const width = Math.max(1, ...positions(texts).map((p) => at(texts, p).length));
  const margin = String(g.height - 1).length;
  const border = " ".repeat(margin) + " +" + ("-".repeat(width + 2) + "+").repeat(g.width);

  const lines = [border];
  for (let y = g.height - 1; y >= 0; y--) {
    const row = texts.rows[y].map((t) => ` ${t.padEnd(width)} |`).join("");
    lines.push(`${String(y).padStart(margin)} |${row}`);
  }
  lines.push(border);

  const columns = texts.rows[0].map((_, x) => String(x).padEnd(width + 3)).join("");
  lines.push(" ".repeat(margin + 3) + columns.trimEnd());
  return lines.join("\n");
}

/** The grid of marks as text. See the example at the top of this file. */
export function toText(g: Grid<Marks>): string {
  return gridToText(g, marksToText);
}

/**
 * Reads a grid written the way `toText` writes it. Handy for writing grids by hand in tests;
 * the rows between bars are enough:
 *
 *     | R1 |    |
 *     | @  | G2 |
 *
 * Row and column numbers and borders are optional. Precondition: all rows have the same
 * number of cells, every cell has well-written marks, and there is exactly one `@`.
 */
export function fromText(text: string): Grid<Marks> {
  const textRows = text
    .split("\n")
    .filter((line) => line.includes("|"))
    .map((line) => line.slice(line.indexOf("|") + 1, line.lastIndexOf("|")).split("|"));

  if (textRows.length === 0) throw new Failure("the text has no row between bars");
  const width = textRows[0].length;
  if (textRows.some((r) => r.length !== width)) throw new Failure("the rows don't all have the same number of cells");

  const height = textRows.length;
  const cursors: Position[] = [];
  const rows = textRows
    .map((row, i) =>
      row.map((cellText, x) => {
        const y = height - 1 - i;
        let rest = cellText.trim();
        if (rest.startsWith("@")) {
          cursors.push({ x, y });
          rest = rest.slice(1).trim();
        }
        return marksFromText(rest, { x, y });
      }),
    )
    .reverse();

  if (cursors.length !== 1) throw new Failure(`there must be exactly one cursor (@), and there are ${cursors.length}`);
  return { width, height, rows, cursor: cursors[0] };
}

function marksFromText(text: string, p: Position): Marks {
  let marks: Marks = noMarks;
  const seen = new Set<string>();
  let rest = text;
  while (rest.length > 0) {
    const found = /^([BKRG])([1-9][0-9]*)/.exec(rest);
    const l = found?.[1];
    const amount = found?.[2];
    const color = colors.find((c) => letter[c] === l);
    if (found === null || amount === undefined || color === undefined) {
      throw new Failure(`can't read cell (${p.x}, ${p.y}): "${text}"`);
    }
    if (seen.has(color)) throw new Failure(`cell (${p.x}, ${p.y}) repeats the color ${color}: "${text}"`);
    seen.add(color);
    marks = { ...marks, [color]: Number(amount) };
    rest = rest.slice(found[0].length);
  }
  return marks;
}
