// Rune: the book's library. It's the microworld where everything you program in the first half
// of the book lives: a grid, a cursor and colored marks. See docs/micromundo.md.
//
// The generators for properties live apart, in "./arbitraries.ts", so that the core doesn't
// depend on fast-check.

export { colors, directions, opposite, neighbor, samePosition, sameValue, Failure, requires } from "./basics.ts";
export type { Color, Direction, Position } from "./basics.ts";

export { gridOf, inside, at, update, withCursor, neighborIn, positions, map, sameGrid } from "./grid.ts";
export type { Grid } from "./grid.ts";

export { noMarks, emptyGrid, sameMarks, run } from "./cursor.ts";
export type { Marks, Cursor, Result, Options } from "./cursor.ts";

export { toText, fromText, gridToText, marksToText } from "./text.ts";

export { sideBySide, expectGrid, expectFailure, expectEqual, judge, reportToText } from "./judge.ts";
export type { Case, Judge, Report, CaseResult } from "./judge.ts";

export { simulate } from "./world.ts";
export type { World } from "./world.ts";
