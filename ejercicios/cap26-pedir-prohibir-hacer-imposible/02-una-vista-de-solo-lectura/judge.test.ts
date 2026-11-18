// Adapter: runs this exercise's judge with vitest, against your skeleton.ts.
// The judge is in judge.ts; the web runs that same judge in the browser.
import { it } from "vitest";
import * as implementation from "./skeleton.ts";
import { judge } from "./judge.ts";

for (const testCase of judge.cases) it(testCase.name, () => testCase.check(implementation));
