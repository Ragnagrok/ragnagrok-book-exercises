import type { Cursor, Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge is the gate. It runs your regression test against versions of the chart: the one
// with the bug (your test has to fail on it: that's what "it reproduces" means), two right fixes
// written differently (your test has to pass on both), and four fixes that agents delivered,
// each of which makes the report go away and breaks something else.

type Chart = Skeleton.Chart;

/** When a column's top gets green, given its datum and the tallest datum. */
type Tallest = (datum: number, maximum: number) => boolean;

/** The chart of chapter 12, with the rule for green tops as a hole, and two other holes. */
function chartWith(tallest: Tallest, options: { readonly onlyFirstTie?: boolean; readonly firstZeroMeansNoGreen?: boolean } = {}): Chart {
  const datum = (c: Cursor): number => c.count("red");
  const goUpAndBack = (c: Cursor, height: number, atTheTop: () => void): void => {
    for (let i = 0; i < height; i++) c.move("north");
    atTheTop();
    for (let i = 0; i < height; i++) c.move("south");
  };
  return (c) => {
    c.goToEdge("south");
    c.goToEdge("west");
    let maximum = datum(c);
    const firstIsZero = datum(c) === 0;
    while (c.canMove("east")) {
      c.move("east");
      maximum = Math.max(maximum, datum(c));
    }
    c.goToEdge("west");
    let marked = false;
    let more = true;
    while (more) {
      const height = datum(c);
      for (let i = 0; i < height; i++) {
        c.move("north");
        c.put("blue");
      }
      for (let i = 0; i < height; i++) c.move("south");
      const skip = (options.onlyFirstTie === true && marked) || (options.firstZeroMeansNoGreen === true && firstIsZero);
      if (!skip && tallest(height, maximum)) {
        goUpAndBack(c, height, () => c.put("green"));
        marked = true;
      }
      more = c.canMove("east");
      if (more) c.move("east");
    }
    c.goToEdge("west");
  };
}

const buggy = chartWith((datum, maximum) => datum === maximum);

const right: readonly { readonly what: string; readonly chart: Chart }[] = [
  { what: "puts back maximum > 0 in isTallest", chart: chartWith((datum, maximum) => maximum > 0 && datum === maximum) },
  { what: "asks that the column's own datum be greater than zero", chart: chartWith((datum, maximum) => datum > 0 && datum === maximum) },
];

const wrong: readonly { readonly what: string; readonly chart: Chart }[] = [
  {
    what: "writes maximum > 1 instead of maximum > 0",
    chart: chartWith((datum, maximum) => maximum > 1 && datum === maximum),
  },
  {
    what: "stops marking tops at all, \"since the green marks were the problem\"",
    chart: chartWith(() => false),
  },
  {
    what: "marks only the first of the tallest bars, \"so there is just one green mark\"",
    chart: chartWith((datum, maximum) => maximum > 0 && datum === maximum, { onlyFirstTie: true }),
  },
  {
    what: "marks no top when the first datum is zero, which is what the report's row had",
    chart: chartWith((datum, maximum) => datum === maximum, { firstZeroMeansNoGreen: true }),
  },
];

/** The message your test gives for `chart`, or `undefined` if it passes. */
function failureOf(regression: typeof Skeleton.regression, chart: Chart): string | undefined {
  try {
    regression(chart);
    return undefined;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

export const judge: Judge<typeof Skeleton> = {
  name: "The gate",
  cases: [
    {
      name: "your test fails on the version with the bug: it reproduces the report",
      check: ({ regression }) => {
        if (failureOf(regression, buggy) === undefined) {
          throw new Error("Your test passes on the version with the bug. A gate with this test would let the work end with nothing fixed.");
        }
      },
    },
    ...right.map((x) => ({
      name: `your test passes on the fix that ${x.what}`,
      check: ({ regression }: typeof Skeleton) => {
        const message = failureOf(regression, x.chart);
        if (message !== undefined) throw new Error(`That fix is right, and your test fails on it:\n\n${message}`);
      },
    })),
    ...wrong.map((x) => ({
      name: `your test catches the fix that ${x.what}`,
      check: ({ regression }: typeof Skeleton) => {
        if (failureOf(regression, x.chart) === undefined) {
          throw new Error(`Your test passes on a fix that ${x.what}. The gate would let it through.`);
        }
      },
    })),
  ],
};
