// The judge looks at what value each name describes, not at how you wrote it.
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "Values of a 6 by 4 grid",
  cases: [
    { name: "cellCount", check: (m) => expectEqual("cellCount", m.cellCount, 24) },
    {
      name: "northEastCorner: columns go from 0 to 5 and rows from 0 to 3",
      check: (m) => expectEqual("northEastCorner", m.northEastCorner, { x: 5, y: 3 }),
    },
    { name: "northOfOrigin", check: (m) => expectEqual("northOfOrigin", m.northOfOrigin, { x: 0, y: 1 }) },
    { name: "backFromEast", check: (m) => expectEqual("backFromEast", m.backFromEast, "west") },
    { name: "goingAndComingBackIsStaying", check: (m) => expectEqual("goingAndComingBackIsStaying", m.goingAndComingBackIsStaying, true) },
    { name: "sizeAsText", check: (m) => expectEqual("sizeAsText", m.sizeAsText, "6 by 4") },
  ],
};
