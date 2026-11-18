import fc from "fast-check";
import { Failure, type Color, type Cursor, type Direction, type Grid, type Marks, type Judge } from "rune";
import * as arb from "rune/arbitraries";
import type * as Skeleton from "./skeleton.ts";

// This judge runs your laws against what agents answered when they were asked for `andThen`.
// The book's answer has to satisfy them on every generated input; each of the other three has
// to break them on some input. The programs are generated as short lists of commands.

type Program = Skeleton.Program;
type AndThen = Skeleton.AndThen;

type Command =
  | { readonly kind: "move"; readonly direction: Direction }
  | { readonly kind: "put"; readonly color: Color }
  | { readonly kind: "take"; readonly color: Color };

const command: fc.Arbitrary<Command> = fc.oneof(
  arb.direction.map((direction): Command => ({ kind: "move", direction })),
  arb.color.map((color): Command => ({ kind: "put", color })),
  arb.color.map((color): Command => ({ kind: "take", color })),
);

function programOf(commands: readonly Command[]): Program {
  return (c: Cursor) => {
    for (const k of commands) {
      switch (k.kind) {
        case "move":
          c.move(k.direction);
          break;
        case "put":
          c.put(k.color);
          break;
        case "take":
          c.take(k.color);
          break;
      }
    }
  };
}

const commands = fc.array(command, { maxLength: 4 });

/** The book's answer. */
const right: AndThen = (first, second) => (c) => {
  first(c);
  second(c);
};

const answers: readonly { readonly what: string; readonly andThen: AndThen }[] = [
  {
    what: "keeps going when the first program fails, \"so one failing step doesn't stop the drawing\"",
    andThen: (first, second) => (c) => {
      try {
        first(c);
      } catch (e) {
        if (!(e instanceof Failure)) throw e;
      }
      second(c);
    },
  },
  {
    what: "runs the two programs in the opposite order",
    andThen: (first, second) => (c) => {
      second(c);
      first(c);
    },
  },
  {
    what: "takes the cursor back to the south-west corner between the two, \"so each piece starts in the same place\"",
    andThen: (first, second) => (c) => {
      first(c);
      c.goToEdge("west");
      c.goToEdge("south");
      second(c);
    },
  },
];

function counterexample(laws: typeof Skeleton.andThenLaws, andThen: AndThen): string | undefined {
  const r = fc.check(
    fc.property(commands, commands, commands, arb.gridOfMarks({ max: 4 }), (a, b, c, g) =>
      laws(andThen, programOf(a), programOf(b), programOf(c), g),
    ),
    { seed: 22, numRuns: 300 },
  );
  if (!r.failed) return undefined;
  const found = r.counterexample;
  if (found === null) return "(fast-check didn't keep the input)";
  const [a, b, c] = found;
  return `a = ${JSON.stringify(a)}, b = ${JSON.stringify(b)}, c = ${JSON.stringify(c)}`;
}

export const judge: Judge<typeof Skeleton> = {
  name: "The laws of andThen",
  cases: [
    {
      name: "the book's andThen satisfies your laws on every input",
      check: ({ andThenLaws }) => {
        const found = counterexample(andThenLaws, right);
        if (found !== undefined) throw new Error(`Your laws say the book's andThen is wrong with ${found}.`);
      },
    },
    ...answers.map((x) => ({
      name: `your laws reject the andThen that ${x.what}`,
      check: ({ andThenLaws }: typeof Skeleton) => {
        if (counterexample(andThenLaws, x.andThen) === undefined) {
          throw new Error(`On 300 generated inputs, your laws didn't find anything wrong with an andThen that ${x.what}.`);
        }
      },
    })),
  ],
};
