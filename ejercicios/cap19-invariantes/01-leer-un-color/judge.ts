import { colors, expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Read a color",
  cases: [
    {
      name: "each of the four names is its color",
      check: ({ parseColor }) => {
        for (const color of colors) expectEqual(`parseColor(${JSON.stringify(color)})`, parseColor(color), color);
      },
    },
    {
      name: "a color Rune doesn't have isn't a color",
      check: ({ parseColor }) => expectEqual('parseColor("violet")', parseColor("violet"), undefined),
    },
    {
      name: "with capitals it isn't a color",
      check: ({ parseColor }) => {
        expectEqual('parseColor("Red")', parseColor("Red"), undefined);
        expectEqual('parseColor("BLUE")', parseColor("BLUE"), undefined);
      },
    },
    {
      name: "with spaces around it it isn't a color",
      check: ({ parseColor }) => {
        expectEqual('parseColor(" red")', parseColor(" red"), undefined);
        expectEqual('parseColor("green ")', parseColor("green "), undefined);
      },
    },
    {
      name: "a piece of a name, or a name with something more, isn't a color",
      check: ({ parseColor }) => {
        expectEqual('parseColor("re")', parseColor("re"), undefined);
        expectEqual('parseColor("blackk")', parseColor("blackk"), undefined);
        expectEqual('parseColor("redblue")', parseColor("redblue"), undefined);
      },
    },
    {
      name: "the empty text isn't a color",
      check: ({ parseColor }) => expectEqual('parseColor("")', parseColor(""), undefined),
    },
  ],
};
