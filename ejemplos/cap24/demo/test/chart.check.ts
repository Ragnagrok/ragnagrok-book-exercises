/// <reference types="node" />
// The project's tests, run with `node --test` (in the demo repository this file is
// test/chart.test.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { fromText, run, sameGrid } from "rune";
import { chart, countBars } from "../src/chart.ts";

test("chart draws the example (1, 3, 2, 0)", () => {
  const r = run(chart, fromText(`
    |      |    |    |   |
    |      |    |    |   |
    |      |    |    |   |
    | @ R1 | R3 | R2 |   |
  `));
  const expected = fromText(`
    |      | B1G1 |    |   |
    |      | B1   | B1 |   |
    | B1   | B1   | B1 |   |
    | @ R1 | R3   | R2 |   |
  `);
  assert.equal(r.kind, "ok");
  assert.ok(sameGrid(r.grid, expected));
});

// countBars

test("countBars counts the data that aren't zero", () => {
  let bars = -1;
  run((c) => {
    bars = countBars(c);
  }, fromText("| @ R1 |   | R2 |"));
  assert.equal(bars, 2);
});

test("countBars of a row of zeros is 0", () => {
  let bars = -1;
  run((c) => {
    bars = countBars(c);
  }, fromText("| @ |   |"));
  assert.equal(bars, 0);
});
