// The book's judge for "El lienzo disperso". Don't open it until you've written your own cases
// on paper (see enunciado.md). It only uses `blank`, `paint` and `colorAt`: it doesn't depend on
// how the implementation writes its keys.
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Sparse canvas",
  cases: [
    {
      name: "a blank canvas has nothing painted",
      check: ({ blank, colorAt }) => expectEqual("colorAt(blank, (0, 0))", colorAt(blank, { x: 0, y: 0 }), undefined),
    },
    {
      name: "what is painted can be read back",
      check: ({ blank, paint, colorAt }) =>
        expectEqual("colorAt after painting (2, 3) red", colorAt(paint(blank, { x: 2, y: 3 }, "red"), { x: 2, y: 3 }), "red"),
    },
    {
      name: "painting a cell doesn't paint its neighbors",
      check: ({ blank, paint, colorAt }) =>
        expectEqual("colorAt (3, 2) after painting (2, 3)", colorAt(paint(blank, { x: 2, y: 3 }, "red"), { x: 3, y: 2 }), undefined),
    },
    {
      name: "painting again replaces the color",
      check: ({ blank, paint, colorAt }) => {
        const twice = paint(paint(blank, { x: 1, y: 1 }, "red"), { x: 1, y: 1 }, "blue");
        expectEqual("colorAt (1, 1) after red and then blue", colorAt(twice, { x: 1, y: 1 }), "blue");
      },
    },
    {
      name: "the canvas it receives stays as it was",
      check: ({ blank, paint, colorAt }) => {
        const one = paint(blank, { x: 0, y: 0 }, "green");
        paint(one, { x: 5, y: 5 }, "black");
        expectEqual("colorAt (5, 5) of the earlier canvas", colorAt(one, { x: 5, y: 5 }), undefined);
        expectEqual("colorAt (0, 0) of blank", colorAt(blank, { x: 0, y: 0 }), undefined);
      },
    },
    {
      name: "negative coordinates are cells too",
      check: ({ blank, paint, colorAt }) =>
        expectEqual("colorAt (-3, -4)", colorAt(paint(blank, { x: -3, y: -4 }, "green"), { x: -3, y: -4 }), "green"),
    },
    {
      name: "(1, 12) and (11, 2) are different cells",
      check: ({ blank, paint, colorAt }) => {
        const canvas = paint(paint(blank, { x: 1, y: 12 }, "red"), { x: 11, y: 2 }, "blue");
        expectEqual("colorAt (1, 12)", colorAt(canvas, { x: 1, y: 12 }), "red");
        expectEqual("colorAt (11, 2)", colorAt(canvas, { x: 11, y: 2 }), "blue");
      },
    },
    {
      name: "painting (11, 2) doesn't paint (1, 12)",
      check: ({ blank, paint, colorAt }) =>
        expectEqual("colorAt (1, 12) after painting (11, 2)", colorAt(paint(blank, { x: 11, y: 2 }, "blue"), { x: 1, y: 12 }), undefined),
    },
  ],
};
