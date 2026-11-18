// Chapter 31's shell, judged from outside: it gets scripted keystrokes, the way a person would
// type them, and what it does is compared with what the core says. The chapter shows the
// outputs of these tests in its ```text salida=…``` blocks.
/// <reference types="node" />
import { PassThrough } from "node:stream";
import fc from "fast-check";
import { describe, expect, it, test } from "vitest";
import { sameGrid, sideBySide, simulate, type Direction } from "rune";
import { outputInBook } from "../libro.ts";
import { firstLevel, secondLevel } from "./levels.ts";
import { defaultKeys, play, type Command, type Outcome } from "./shell.ts";
import { parseLevel, show, sokoban, won, type State } from "./sokoban.ts";

const chapter = "31-sokoban.md";

/** Requires that `shown` is exactly what the chapter shows in its ```text salida=id``` block. */
function shownIs(shown: string, id: string): void {
  expect(shown).toBe(outputInBook(chapter, id));
}

function level(text: string): State {
  const p = parseLevel(text);
  if (p.kind === "invalid") throw new Error(`not a level: ${p.reason}`);
  return p.state;
}

// #region scripted
/** Plays `level` with these keystrokes, one chunk each, and then closes the input. */
async function scripted(
  start: State,
  keystrokes: readonly string[],
  keys: ReadonlyMap<string, Command> = defaultKeys,
): Promise<{ readonly outcome: Outcome; readonly screen: string }> {
  const input = new PassThrough();
  const output = new PassThrough();
  let screen = "";
  output.on("data", (chunk: Buffer) => (screen += chunk.toString()));
  const game = play(start, input, output, keys);
  for (const k of keystrokes) input.write(k);
  input.end();
  return { outcome: await game, screen };
}
// #endregion

/** The last frame the shell drew: what's after the last "clear the screen". */
function lastFrame(screen: string): string {
  const frames = screen.split("\u001b[2J\u001b[H");
  return frames[frames.length - 1] ?? "";
}

describe("the shell, with scripted keys", () => {
  test("solving the first level with the arrows and WASD", async () => {
    const { outcome, screen } = await scripted(level(firstLevel), ["a", "\u001b[D", "w", "d"]);
    expect(outcome.kind).toBe("solved");
    shownIs(`${lastFrame(screen).trimEnd()}\n\n(${outcome.kind}, ${outcome.moves} moves)`, "cascara-resuelto");
  });

  test("u undoes the last move, and a blocked move doesn't count", async () => {
    const start = level(firstLevel);
    const { outcome } = await scripted(start, ["s", "a", "u"]);
    expect(outcome.kind).toBe("closed");
    expect(outcome.moves).toBe(0);
    expect(sameGrid(outcome.state, start)).toBe(true);
  });

  test("r goes back to the start", async () => {
    const start = level(secondLevel);
    const { outcome } = await scripted(start, ["a", "w", "r"]);
    expect(sameGrid(outcome.state, start)).toBe(true);
  });

  test("q and Ctrl+C quit, and the keys after them are ignored", async () => {
    for (const quit of ["q", "\u0003"]) {
      const { outcome } = await scripted(level(firstLevel), ["a", quit, "a", "w", "d"]);
      expect(outcome.kind).toBe("quit");
      expect(outcome.moves).toBe(1);
    }
  });

  test("several keys in one chunk, as when they are pasted", async () => {
    const { outcome } = await scripted(level(firstLevel), ["aawd"]);
    expect(outcome.kind).toBe("solved");
  });
});

// #region faithful
/** What the request says each key means. Written from the request, not from the shell. */
const meaning: Readonly<Record<string, Direction>> = {
  w: "north", "\u001b[A": "north",
  s: "south", "\u001b[B": "south",
  d: "east", "\u001b[C": "east",
  a: "west", "\u001b[D": "west",
};
const moveKeys = fc.array(fc.constantFrom(...Object.keys(meaning)), { maxLength: 12 });

/** The state the core reaches with those keys: the first one that's won, or the last one. */
function expected(start: State, keys: readonly string[]): State {
  const visited = simulate(sokoban(start), keys.map((k) => meaning[k] ?? "north"));
  return visited.find(won) ?? visited[visited.length - 1] ?? start;
}

/** The shell is faithful to the core: with any keys, it ends where the core says. */
const faithful = (start: State, keys: ReadonlyMap<string, Command>) =>
  fc.asyncProperty(moveKeys, async (ks) => {
    const { outcome } = await scripted(start, ks, keys);
    return sameGrid(outcome.state, expected(start, ks));
  });
// #endregion

/** The agent's first answer: in screen rows, up is y - 1, so it mapped up to south. */
const firstAnswer: ReadonlyMap<string, Command> = new Map([
  ...defaultKeys,
  ["w", { kind: "move", direction: "south" }],
  ["\u001b[A", { kind: "move", direction: "south" }],
  ["s", { kind: "move", direction: "north" }],
  ["\u001b[B", { kind: "move", direction: "north" }],
]);

describe("the shell is faithful to the core", () => {
  it("the shell of the chapter", async () => {
    await fc.assert(faithful(level(secondLevel), defaultKeys), { numRuns: 200 });
  });

  test("the agent's first answer isn't", async () => {
    let report = "(it held)";
    try {
      await fc.assert(faithful(level(secondLevel), firstAnswer), { seed: 31 });
    } catch (e) {
      report = e instanceof Error ? e.message : String(e);
    }
    shownIs(report, "informe-fiel");
  });

  test("the first answer, on the second level, with the key the report gives", async () => {
    const start = level(secondLevel);
    const { outcome } = await scripted(start, ["w"], firstAnswer);
    const core = sokoban(start).step(start, "north");
    const shown = sideBySide(show(core), show(outcome.state), ["what the core says for north", "what the first answer does with w"]);
    shownIs(shown, "w-al-reves");
  });
});
