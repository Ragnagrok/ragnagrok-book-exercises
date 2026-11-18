// The book's judge for this exercise. It is the module's first user: it only uses what
// skeleton.ts exports, so it would judge any representation of the garden the same way.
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

export const judge: Judge<typeof Skeleton> = {
  name: "Sow and harvest",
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
  ],
};
