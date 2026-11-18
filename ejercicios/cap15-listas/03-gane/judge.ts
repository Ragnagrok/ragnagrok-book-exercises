// The book's judge for "¿Gané?". Don't open it until you've written your own cases on paper
// (see enunciado.md).
import { expectEqual, type Judge, type Position } from "rune";
import type * as Skeleton from "./skeleton.ts";
import type { Level } from "./skeleton.ts";

/** A 5 by 3 level with no walls and the player at (0, 1); only boxes and targets change. */
function levelWith(boxes: readonly Position[], targets: readonly Position[]): Level {
  return { width: 5, height: 3, walls: [], boxes, targets, player: { x: 0, y: 1 } };
}

export const judge: Judge<typeof Skeleton> = {
  name: "Won?",
  cases: [
    {
      name: "the chapter's level is not won: the box at (1, 1) is on no target",
      check: ({ won }) =>
        expectEqual("won", won({
          width: 5,
          height: 3,
          walls: [{ x: 2, y: 0 }, { x: 2, y: 2 }],
          boxes: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
          targets: [{ x: 3, y: 1 }, { x: 4, y: 2 }],
          player: { x: 0, y: 1 },
        }), false),
    },
    {
      name: "two boxes on their two targets: won",
      check: ({ won }) => expectEqual("won", won(levelWith([{ x: 1, y: 1 }, { x: 3, y: 2 }], [{ x: 1, y: 1 }, { x: 3, y: 2 }])), true),
    },
    {
      name: "the order of the lists doesn't matter",
      check: ({ won }) => expectEqual("won", won(levelWith([{ x: 3, y: 2 }, { x: 1, y: 1 }], [{ x: 1, y: 1 }, { x: 3, y: 2 }])), true),
    },
    {
      name: "one box on a target and one off: not won",
      check: ({ won }) => expectEqual("won", won(levelWith([{ x: 1, y: 1 }, { x: 2, y: 1 }], [{ x: 1, y: 1 }, { x: 3, y: 1 }])), false),
    },
    {
      name: "a target left over: every box is on a target, so it's won",
      check: ({ won }) => expectEqual("won", won(levelWith([{ x: 1, y: 1 }], [{ x: 1, y: 1 }, { x: 4, y: 0 }])), true),
    },
    {
      name: "a level with no boxes is won",
      check: ({ won }) => expectEqual("won", won(levelWith([], [{ x: 4, y: 0 }])), true),
    },
    {
      name: "the player standing on a target doesn't win anything",
      check: ({ won }) => expectEqual("won", won(levelWith([{ x: 2, y: 2 }], [{ x: 0, y: 1 }])), false),
    },
  ],
};
