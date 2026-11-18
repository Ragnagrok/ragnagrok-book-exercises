import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";
import type { Plot } from "./skeleton.ts";

const empty: Plot = { crop: "none", days: 0, watered: false };

export const judge: Judge<typeof Skeleton> = {
  name: "Tend a plot",
  cases: [
    {
      name: "daysLeft: a tomato with 2 days needs 3 more",
      check: ({ daysLeft }) => expectEqual("daysLeft of a tomato with 2 days", daysLeft({ crop: "tomato", days: 2, watered: false }), 3),
    },
    {
      name: "daysLeft: a lettuce just sown needs 3",
      check: ({ daysLeft }) => expectEqual("daysLeft of a lettuce with 0 days", daysLeft({ crop: "lettuce", days: 0, watered: true }), 3),
    },
    {
      name: "daysLeft: a carrot with exactly 4 days needs none",
      check: ({ daysLeft }) => expectEqual("daysLeft of a carrot with 4 days", daysLeft({ crop: "carrot", days: 4, watered: false }), 0),
    },
    {
      name: "daysLeft: a lettuce past its days needs none, not a negative number",
      check: ({ daysLeft }) => expectEqual("daysLeft of a lettuce with 7 days", daysLeft({ crop: "lettuce", days: 7, watered: false }), 0),
    },
    { name: "daysLeft: an empty plot needs none", check: ({ daysLeft }) => expectEqual("daysLeft of an empty plot", daysLeft(empty), 0) },
    {
      name: "sowIfEmpty: sows an empty plot",
      check: ({ sowIfEmpty }) => expectEqual("sowIfEmpty(empty, \"carrot\")", sowIfEmpty(empty, "carrot"), { crop: "carrot", days: 0, watered: false }),
    },
    {
      name: "sowIfEmpty: doesn't replace what's already sown",
      check: ({ sowIfEmpty }) =>
        expectEqual("sowIfEmpty of a tomato with 2 days, with \"lettuce\"", sowIfEmpty({ crop: "tomato", days: 2, watered: true }, "lettuce"), {
          crop: "tomato",
          days: 2,
          watered: true,
        }),
    },
    {
      name: "tend: an empty plot gets sown",
      check: ({ tend }) => expectEqual("tend(empty, \"tomato\")", tend(empty, "tomato"), { crop: "tomato", days: 0, watered: false }),
    },
    {
      name: "tend: a plant that isn't ready gets watered, and keeps its crop and days",
      check: ({ tend }) =>
        expectEqual("tend of a carrot with 1 day, with \"lettuce\"", tend({ crop: "carrot", days: 1, watered: false }, "lettuce"), { crop: "carrot", days: 1, watered: true }),
    },
    {
      name: "tend: a ready plant is left as it is",
      check: ({ tend }) =>
        expectEqual("tend of a lettuce with 3 days", tend({ crop: "lettuce", days: 3, watered: false }, "tomato"), { crop: "lettuce", days: 3, watered: false }),
    },
    {
      name: "tend: doesn't change the plot it receives",
      check: ({ tend }) => {
        const before: Plot = { crop: "carrot", days: 1, watered: false };
        tend(before, "tomato");
        expectEqual("the plot passed to tend, after calling it", before, { crop: "carrot", days: 1, watered: false });
      },
    },
  ],
};
