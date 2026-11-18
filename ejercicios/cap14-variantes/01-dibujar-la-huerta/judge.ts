import { expectEqual, gridOf, gridToText, update, type Grid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";
import type { Plot } from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Draw the garden",
  cases: [
    { name: "isReady: a lettuce with exactly 3 days is ready", check: ({ isReady }) => expectEqual("isReady", isReady({ kind: "growing", crop: "lettuce", days: 3, watered: false }), true) },
    { name: "isReady: a carrot with 3 days isn't ready yet", check: ({ isReady }) => expectEqual("isReady", isReady({ kind: "growing", crop: "carrot", days: 3, watered: true }), false) },
    { name: "isReady: empty soil isn't ready", check: ({ isReady }) => expectEqual("isReady", isReady({ kind: "empty" }), false) },
    { name: "isReady: a path isn't ready", check: ({ isReady }) => expectEqual("isReady", isReady({ kind: "path" }), false) },
    {
      name: "water: a plant gets watered and keeps its crop and days",
      check: ({ water }) =>
        expectEqual("water of a tomato with 2 days", water({ kind: "growing", crop: "tomato", days: 2, watered: false }), { kind: "growing", crop: "tomato", days: 2, watered: true }),
    },
    { name: "water: soil stays soil", check: ({ water }) => expectEqual("water of empty soil", water({ kind: "empty" }), { kind: "empty" }) },
    { name: "water: a path stays a path", check: ({ water }) => expectEqual("water of a path", water({ kind: "path" }), { kind: "path" }) },
    { name: "plotToText: empty soil", check: ({ plotToText }) => expectEqual("plotToText", plotToText({ kind: "empty" }), ".") },
    { name: "plotToText: a path", check: ({ plotToText }) => expectEqual("plotToText", plotToText({ kind: "path" }), "#") },
    {
      name: "plotToText: a dry plant",
      check: ({ plotToText }) => expectEqual("plotToText", plotToText({ kind: "growing", crop: "carrot", days: 4, watered: false }), "C4"),
    },
    {
      name: "plotToText: a watered plant",
      check: ({ plotToText }) => expectEqual("plotToText", plotToText({ kind: "growing", crop: "tomato", days: 2, watered: true }), "T2~"),
    },
    {
      name: "the whole garden, drawn",
      check: ({ plotToText }) => {
        let g: Grid<Plot> = gridOf(3, 1, { kind: "empty" });
        g = update(g, { x: 1, y: 0 }, (): Plot => ({ kind: "path" }));
        g = update(g, { x: 2, y: 0 }, (): Plot => ({ kind: "growing", crop: "lettuce", days: 1, watered: true }));
        expectEqual("the drawing", gridToText(g, plotToText), ["  +-----+-----+-----+", "0 | @ . | #   | L1~ |", "  +-----+-----+-----+", "    0     1     2"].join("\n"));
      },
    },
  ],
};
