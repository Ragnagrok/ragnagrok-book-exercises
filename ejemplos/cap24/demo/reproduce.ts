/// <reference types="node" />
// The report: "with every datum at zero, the chart puts green marks on the data row".
// Turned into a yes-or-no question that a machine can ask a thousand times.
// Exit 0: it works. Exit 1: the bug is there. Either way, it prints what it saw.
import { at, fromText, positions, run, toText } from "rune";
import { chart } from "./src/chart.ts";

const r = run(chart, fromText(`
  |   |   |
  | @ |   |
`));
const green = positions(r.grid).filter((p) => at(r.grid, p).green > 0).length;
console.log(toText(r.grid));
console.log(`${r.kind}, with green marks on ${green} cells (there should be none)`);
process.exitCode = r.kind === "ok" && green === 0 ? 0 : 1;
