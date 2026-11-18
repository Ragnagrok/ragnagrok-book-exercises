import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

export const judge: Judge<typeof Skeleton> = {
  name: "The next morning",
  cases: [
    {
      name: "a watered plant grows one day and wakes up dry",
      check: ({ nextDay }) =>
        expectEqual("nextDay of a watered lettuce with 2 days", nextDay({ kind: "growing", crop: "lettuce", days: 2, watered: true }), {
          kind: "growing",
          crop: "lettuce",
          days: 3,
          watered: false,
        }),
    },
    {
      name: "a plant that wasn't watered keeps its days",
      check: ({ nextDay }) =>
        expectEqual("nextDay of a dry tomato with 2 days", nextDay({ kind: "growing", crop: "tomato", days: 2, watered: false }), {
          kind: "growing",
          crop: "tomato",
          days: 2,
          watered: false,
        }),
    },
    {
      name: "a seedling that wasn't watered stays a seedling",
      check: ({ nextDay }) =>
        expectEqual("nextDay of a dry carrot just sown", nextDay({ kind: "growing", crop: "carrot", days: 0, watered: false }), {
          kind: "growing",
          crop: "carrot",
          days: 0,
          watered: false,
        }),
    },
    { name: "empty soil stays empty", check: ({ nextDay }) => expectEqual("nextDay of empty soil", nextDay({ kind: "empty" }), { kind: "empty" }) },
    { name: "a path stays a path", check: ({ nextDay }) => expectEqual("nextDay of a path", nextDay({ kind: "path" }), { kind: "path" }) },
    {
      name: "the crop doesn't change overnight",
      check: ({ nextDay }) => {
        const after = nextDay({ kind: "growing", crop: "carrot", days: 1, watered: true });
        expectEqual("the crop after a night", after.kind === "growing" ? after.crop : after.kind, "carrot");
      },
    },
  ],
};
