import { at, expectEqual, gridOf, sameGrid, update, withCursor, type Grid, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";
import type { Plot } from "./skeleton.ts";

const empty: Plot = { crop: "none", days: 0, watered: false };

/** A 3 by 2 garden: a ready lettuce, a young tomato, a ready (and watered) carrot. */
function garden(): Grid<Plot> {
  let g: Grid<Plot> = gridOf(3, 2, empty);
  g = update(g, { x: 0, y: 1 }, () => ({ crop: "lettuce", days: 3, watered: false }));
  g = update(g, { x: 1, y: 1 }, () => ({ crop: "tomato", days: 2, watered: false }));
  g = update(g, { x: 2, y: 0 }, () => ({ crop: "carrot", days: 6, watered: true }));
  return g;
}

export const judge: Judge<typeof Skeleton> = {
  name: "Harvest",
  cases: [
    {
      name: "the drawing shows the ready plots empty and the rest in place",
      check: ({ harvest, gardenToText }) =>
        expectEqual(
          "the drawing after harvesting",
          gardenToText(harvest(garden())),
          ["  +-----+-----+-----+", "1 | .   | T2  | .   |", "0 | @ . | .   | .   |", "  +-----+-----+-----+", "    0     1     2"].join("\n"),
        ),
    },
    {
      name: "a harvested plot is exactly an empty plot, days and watering included",
      check: ({ harvest }) => expectEqual("the plot at (0, 1) after harvesting a lettuce with 3 days", at(harvest(garden()), { x: 0, y: 1 }), empty),
    },
    {
      name: "a harvested plot that was watered is left exactly empty too",
      check: ({ harvest }) => expectEqual("the plot at (2, 0) after harvesting a watered carrot", at(harvest(garden()), { x: 2, y: 0 }), empty),
    },
    {
      name: "a plant that isn't ready stays as it was",
      check: ({ harvest }) =>
        expectEqual("the tomato at (1, 1) after harvesting", at(harvest(garden()), { x: 1, y: 1 }), { crop: "tomato", days: 2, watered: false }),
    },
    {
      name: "a garden with nothing ready stays the same",
      check: ({ harvest }) => {
        const empty2by1: Grid<Plot> = gridOf(2, 1, empty);
        const young = update(empty2by1, { x: 1, y: 0 }, (): Plot => ({ crop: "lettuce", days: 2, watered: true }));
        expectEqual("whether the garden stayed the same", sameGrid(harvest(young), young), true);
      },
    },
    {
      name: "the cursor stays where it was",
      check: ({ harvest }) => expectEqual("the cursor after harvesting", harvest(withCursor(garden(), { x: 2, y: 1 })).cursor, { x: 2, y: 1 }),
    },
  ],
};
