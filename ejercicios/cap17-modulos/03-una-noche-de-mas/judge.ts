// The book's judge for this exercise. Don't open it until you've written your own cases on
// paper (see enunciado.md). It only uses what skeleton.ts exports.
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type Garden = Skeleton.Garden;

/** The text of the plot at column `x` of the top row (`y` = height - 1) of a drawing. */
function topRowCell(drawing: string, x: number): string {
  const row = drawing.split("\n")[1] ?? "";
  return (row.split("|")[x + 1] ?? "").replace("@", "").trim();
}

/** `n` mornings, watering the plot at (0, 0) only on the days `wet` says. */
function days(m: typeof Skeleton, g: Garden, wet: readonly boolean[]): Garden {
  let result = g;
  for (const w of wet) {
    result = m.nextDay(w ? m.water(result, { x: 0, y: 0 }) : result);
  }
  return result;
}

export const judge: Judge<typeof Skeleton> = {
  name: "Water and next day",
  cases: [
    {
      name: "a watered plant shows ~ until the morning",
      check: (m) => {
        const g = m.water(m.sow(m.emptyGarden(1, 1), { x: 0, y: 0 }, "lettuce"), { x: 0, y: 0 });
        expectEqual("the plot", topRowCell(m.draw(g), 0), "L0~");
      },
    },
    {
      name: "the next morning it has grown one day and is dry",
      check: (m) => {
        const g = days(m, m.sow(m.emptyGarden(1, 1), { x: 0, y: 0 }, "lettuce"), [true]);
        expectEqual("the plot", topRowCell(m.draw(g), 0), "L1");
      },
    },
    {
      name: "watered once, it grows one day, not one per night",
      check: (m) => {
        const g = days(m, m.sow(m.emptyGarden(1, 1), { x: 0, y: 0 }, "lettuce"), [true, false, false]);
        expectEqual("the plot after three nights", topRowCell(m.draw(g), 0), "L1");
        expectEqual("ready", m.isReadyAt(g, { x: 0, y: 0 }), false);
      },
    },
    {
      name: "a plant that is never watered doesn't grow",
      check: (m) => {
        const g = days(m, m.sow(m.emptyGarden(1, 1), { x: 0, y: 0 }, "carrot"), [false, false]);
        expectEqual("the plot", topRowCell(m.draw(g), 0), "C0");
      },
    },
    {
      name: "watering twice in a day is still one day of growth",
      check: (m) => {
        let g = m.sow(m.emptyGarden(1, 1), { x: 0, y: 0 }, "tomato");
        g = m.nextDay(m.water(m.water(g, { x: 0, y: 0 }), { x: 0, y: 0 }));
        expectEqual("the plot", topRowCell(m.draw(g), 0), "T1");
      },
    },
    {
      name: "watering every day for three days makes a lettuce ready",
      check: (m) => {
        const g = days(m, m.sow(m.emptyGarden(1, 1), { x: 0, y: 0 }, "lettuce"), [true, true, true]);
        expectEqual("ready", m.isReadyAt(g, { x: 0, y: 0 }), true);
      },
    },
    {
      name: "watering bare soil changes nothing",
      check: (m) => {
        const bare = m.emptyGarden(2, 1);
        expectEqual("the drawing", m.draw(m.nextDay(m.water(bare, { x: 1, y: 0 }))), m.draw(bare));
      },
    },
  ],
};
