// The book's judge for this exercise: the cases of exercises 01 and 03, which only use the
// interface, plus one with a big garden. It doesn't look at `plants`: any representation that
// keeps the contracts passes.
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

/** Requires that `f` fails with a reason that contains `reason`. */
function expectFailureOf(what: string, f: () => unknown, reason: string): void {
  try {
    f();
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (message.includes(reason)) return;
    throw new Error(`${what}: it was expected to fail with "...${reason}...", but it failed with "${message}".`);
  }
  throw new Error(`${what}: it was expected to fail with "...${reason}...", but it didn't fail.`);
}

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
  name: "The garden on a Map",
  cases: [
    {
      name: "sowing on bare soil puts a plant of 0 days there",
      check: (m) => {
        const g = m.sow(m.emptyGarden(3, 2), { x: 2, y: 1 }, "carrot");
        expectEqual("the plants ready", m.readyCount(g), 0);
        const drawing = m.draw(g).split("\n")[1] ?? "";
        expectEqual("the top row of the drawing", drawing.replace(/\s+/g, " ").trim(), "1 | . | . | C0 |");
      },
    },
    {
      name: "sowing where something is already sown fails",
      check: (m) => {
        const g = m.sow(m.emptyGarden(2, 2), { x: 1, y: 0 }, "lettuce");
        expectFailureOf("sow twice at (1, 0)", () => m.sow(g, { x: 1, y: 0 }, "tomato"), "already sown");
      },
    },
    {
      name: "sowing outside the garden fails",
      check: (m) => {
        expectFailureOf("sow at (2, 0) in a 2 by 2 garden", () => m.sow(m.emptyGarden(2, 2), { x: 2, y: 0 }, "lettuce"), "outside");
      },
    },
    {
      name: "a ready plant is harvested: the plot is bare again and the basket has one more",
      check: (m) => {
        let g = m.sow(m.emptyGarden(2, 1), { x: 0, y: 0 }, "lettuce");
        for (let day = 0; day < 3; day++) g = m.nextDay(m.water(g, { x: 0, y: 0 }));
        expectEqual("ready before harvesting", m.isReadyAt(g, { x: 0, y: 0 }), true);
        const after = m.harvest(g, { x: 0, y: 0 });
        expectEqual("the basket", m.harvested(after), 1);
        expectEqual("the drawing after harvesting", m.draw(after), m.draw(m.emptyGarden(2, 1)));
      },
    },
    {
      name: "a plant that isn't ready can't be harvested",
      check: (m) => {
        let g = m.sow(m.emptyGarden(2, 1), { x: 1, y: 0 }, "carrot");
        for (let day = 0; day < 3; day++) g = m.nextDay(m.water(g, { x: 1, y: 0 }));
        expectFailureOf("harvest a carrot of 3 days", () => m.harvest(g, { x: 1, y: 0 }), "nothing ready");
      },
    },
    {
      name: "bare soil can't be harvested",
      check: (m) => {
        expectFailureOf("harvest bare soil", () => m.harvest(m.emptyGarden(1, 1), { x: 0, y: 0 }), "nothing ready");
      },
    },
    {
      name: "after harvesting, the plot can be sown again",
      check: (m) => {
        let g = m.sow(m.emptyGarden(1, 1), { x: 0, y: 0 }, "lettuce");
        for (let day = 0; day < 3; day++) g = m.nextDay(m.water(g, { x: 0, y: 0 }));
        g = m.sow(m.harvest(g, { x: 0, y: 0 }), { x: 0, y: 0 }, "tomato");
        expectEqual("the basket", m.harvested(g), 1);
        expectEqual("ready right after sowing", m.isReadyAt(g, { x: 0, y: 0 }), false);
      },
    },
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
    {
      name: "in a 12 by 13 garden, (1, 12) and (11, 2) are two different plots",
      check: (m) => {
        let g = m.emptyGarden(12, 13);
        g = m.sow(g, { x: 1, y: 12 }, "lettuce");
        g = m.sow(g, { x: 11, y: 2 }, "carrot");
        for (let day = 0; day < 3; day++) g = m.nextDay(m.water(g, { x: 1, y: 12 }));
        expectEqual("lettuce at (1, 12) ready", m.isReadyAt(g, { x: 1, y: 12 }), true);
        expectEqual("carrot at (11, 2) ready", m.isReadyAt(g, { x: 11, y: 2 }), false);
        expectEqual("plants ready", m.readyCount(g), 1);
      },
    },
  ],
};
