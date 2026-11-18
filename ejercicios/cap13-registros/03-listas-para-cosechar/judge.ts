// The book's judge for this exercise. Don't open it until you've written your own cases
// on paper (see enunciado.md).
import { expectEqual, gridOf, update, type Grid, type Judge, type Position } from "rune";
import type * as Skeleton from "./skeleton.ts";
import type { Crop, Plot } from "./skeleton.ts";

const empty: Plot = { crop: "none", days: 0, watered: false };

/** A garden of `width` by `height` with the given plots sown. */
function garden(width: number, height: number, sown: readonly (readonly [Position, Crop, number])[]): Grid<Plot> {
  let g: Grid<Plot> = gridOf(width, height, empty);
  for (const [p, crop, days] of sown) {
    g = update(g, p, () => ({ crop: crop, days: days, watered: false }));
  }
  return g;
}

export const judge: Judge<typeof Skeleton> = {
  name: "Ready to harvest",
  cases: [
    {
      name: "plants well past their days count",
      check: ({ readyCount }) =>
        expectEqual("lettuces ready, two lettuces with 6 days", readyCount(garden(2, 1, [[{ x: 0, y: 0 }, "lettuce", 6], [{ x: 1, y: 0 }, "lettuce", 6]]), "lettuce"), 2),
    },
    {
      name: "a lettuce with exactly 3 days is ready",
      check: ({ readyCount }) => expectEqual("lettuces ready, one lettuce with 3 days", readyCount(garden(1, 1, [[{ x: 0, y: 0 }, "lettuce", 3]]), "lettuce"), 1),
    },
    {
      name: "a tomato with exactly 5 days is ready",
      check: ({ readyCount }) => expectEqual("tomatoes ready, one tomato with 5 days", readyCount(garden(2, 2, [[{ x: 1, y: 1 }, "tomato", 5]]), "tomato"), 1),
    },
    {
      name: "a plant one day short isn't ready",
      check: ({ readyCount }) => expectEqual("carrots ready, one carrot with 3 days", readyCount(garden(1, 1, [[{ x: 0, y: 0 }, "carrot", 3]]), "carrot"), 0),
    },
    {
      name: "other crops don't count, even if they're ready",
      check: ({ readyCount }) =>
        expectEqual("carrots ready, with a ready lettuce and a ready tomato", readyCount(garden(2, 1, [[{ x: 0, y: 0 }, "lettuce", 9], [{ x: 1, y: 0 }, "tomato", 9]]), "carrot"), 0),
    },
    {
      name: "every row and every column is counted, in a garden that isn't square",
      check: ({ readyCount }) =>
        expectEqual(
          "lettuces ready, in the four corners of a 5 by 2 garden",
          readyCount(garden(5, 2, [[{ x: 0, y: 0 }, "lettuce", 4], [{ x: 4, y: 0 }, "lettuce", 4], [{ x: 0, y: 1 }, "lettuce", 4], [{ x: 4, y: 1 }, "lettuce", 4]]), "lettuce"),
          4,
        ),
    },
    {
      name: "an empty garden has nothing ready",
      check: ({ readyCount }) => expectEqual("tomatoes ready in an empty garden", readyCount(garden(3, 3, []), "tomato"), 0),
    },
  ],
};
