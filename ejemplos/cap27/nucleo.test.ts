/// <reference types="node" />
// Chapter 27's examples. The regions are the code the chapter shows; the last `describe` checks
// everything else the chapter says: its outputs, its counterexamples and that its code blocks
// are this code.
import { readFileSync } from "node:fs";
import fc from "fast-check";
import { describe, expect, test } from "vitest";
import { emptyGrid, gridToText, sameGrid, sameValue, simulate } from "rune";
import { archivosDelLibro } from "../../interactivo/generado/archivos.ts";
import { compilar } from "../../interactivo/src/compilar.ts";
import { outputInBook } from "../libro.ts";
import { blockInBook, regionOf } from "../cap21/regions.ts";
import { commandToText, initialCard, modelResponses, modelStep, responseToText, type Card, type CardCommand, type Response } from "./card-model.ts";
import { mutantStep, step, type Code, type Event } from "./giftcard.ts";
import { keyToAction, painter, play } from "./painter.ts";
import { twoBranches } from "./shell.ts";
import * as v1 from "./service/v1.ts";
import * as v2 from "./service/v2.ts";
import * as v3 from "./service/v3.ts";

const chapter = "27-nucleo-y-cascara.md";

// --- The painter -----------------------------------------------------------------------------

const world = painter(emptyGrid(4, 3));
const keys = ["r", "d", "d", "b", "w", "r", "x", "d", "d"];

describe("the painter", () => {
  test("what the shell shows after the keys", () => {
    const screens: string[] = [];
    play(world, keyToAction, { keys, show: (s) => screens.push(s) });
    expect(screens.at(-1)).toBe(outputInBook(chapter, "pintor"));
    // One screen at the start, and one per key that means something ("x" means nothing).
    expect(screens.length).toBe(1 + keys.filter((k) => keyToAction(k) !== undefined).length);
  });

  // #region shell-law
  test("the shell decides nothing: it ends where simulate ends, and shows what the core draws", () => {
    const anyKey = fc.constantFrom("w", "a", "s", "d", "r", "b", "x");
    fc.assert(
      fc.property(fc.array(anyKey, { maxLength: 30 }), (keys) => {
        const screens: string[] = [];
        const final = play(world, keyToAction, { keys, show: (s) => screens.push(s) });
        const actions = keys.flatMap((k) => keyToAction(k) ?? []);
        const states = simulate(world, actions);
        const drawn = states.map((s) => gridToText(world.draw(s), (t) => t));
        return sameGrid(final, states[states.length - 1] ?? world.initial) && sameValue(screens, drawn);
      }),
    );
  });
  // #endregion
});

// --- The gift card core ----------------------------------------------------------------------

// #region at-most-once
const events = fc.array(fc.constantFrom<Event>("sale", "redemption", "expiry"), { maxLength: 50 });

/** How many times the events redeem a code that starts available. */
function redemptions(core: typeof step, evs: readonly Event[]): number {
  let code: Code = "available";
  let count = 0;
  for (const e of evs) {
    const { next } = core(code, e);
    if (next === "redeemed" && code !== "redeemed") count++;
    code = next;
  }
  return count;
}

const redeemedAtMostOnce = (core: typeof step) => fc.property(events, (evs) => redemptions(core, evs) <= 1);
// #endregion

function reportOf<Ts extends unknown[]>(property: fc.IRawProperty<Ts>, seed: number): string {
  try {
    fc.assert(property, { seed });
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
  return "(it held)";
}

describe("the gift card core", () => {
  test("a code is redeemed at most once, on 10 000 sequences", () => {
    fc.assert(redeemedAtMostOnce(step), { numRuns: 10_000, seed: 27 });
  });

  test("the property catches the mutant, and shrinks it to four events", () => {
    expect(reportOf(redeemedAtMostOnce(mutantStep), 27)).toBe(outputInBook(chapter, "mutante"));
  });

  test("every combination of state and event, as the chapter's table says", () => {
    const table = [...outputInBook(chapter, "tabla-del-nucleo").split("\n")].slice(2);
    const codes: Code[] = ["available", "sold", "redeemed", "expired"];
    const evs: Event[] = ["sale", "redemption", "expiry"];
    const rows = codes.flatMap((c) =>
      evs.map((e) => {
        const d = step(c, e);
        const commands = d.commands.map((k) => (k.kind === "notify" ? `notify ${k.code}` : `reject ${k.event}`)).join(", ");
        return `${c.padEnd(10)} ${e.padEnd(11)} ${d.next.padEnd(9)} ${commands === "" ? "-" : commands}`;
      }),
    );
    expect(rows).toEqual(table);
  });

  // #region gate
  test("the gate: the core imports nothing, and doesn't reach for the clock, chance or the console", () => {
    const core = readFileSync(new URL("./giftcard.ts", import.meta.url), "utf8");
    expect(core).not.toMatch(/^\s*import\b/m);
    for (const name of ["Date", "Math.random", "console", "fetch", "process", "globalThis"]) {
      expect(core.includes(name), `the core mentions ${name}`).toBe(false);
    }
  });
  // #endregion

  test("a core that reads the clock compiles with the book's TypeScript", () => {
    const c = compilar(blockInBook(chapter, "reloj"), "modulo", archivosDelLibro);
    expect(c.diagnosticos).toEqual([]);
  });
});

// --- The race --------------------------------------------------------------------------------

test("two branches: the naive write hands over two gifts, the conditional one", () => {
  const lines = [`naive: ${twoBranches("naive")} gift(s) handed over`, `conditional: ${twoBranches("conditional")} gift(s) handed over`];
  expect(lines.join("\n")).toBe(outputInBook(chapter, "carrera"));
});

// --- The oracle ------------------------------------------------------------------------------

/** What the lockstep needs from the system: one command in, one response out. */
interface Service {
  handle(command: CardCommand): Response;
}

// #region lockstep
/** What fast-check carries along as the model: the card as the model sees it. */
interface Model {
  card: Card;
}

/** One command, sent to the model and to the system. Their answers have to be the same. */
class Lockstep implements fc.Command<Model, Service> {
  constructor(readonly command: CardCommand) {}

  check(): boolean {
    return true; // any command can be sent at any moment
  }

  run(model: Model, system: Service): void {
    const expected = modelStep(this.command, model.card);
    model.card = expected.card;
    const actual = system.handle(this.command);
    if (!sameValue(actual, expected.response)) {
      throw new Error(`${this.toString()}: the model says ${responseToText(expected.response)}, the system says ${responseToText(actual)}`);
    }
  }

  toString(): string {
    return commandToText(this.command);
  }
}

const amount = fc.integer({ min: 1, max: 100 });
const anyCommand = [
  amount.map((n) => new Lockstep({ kind: "sell", amount: n })),
  amount.map((n) => new Lockstep({ kind: "redeem", amount: n })),
  fc.constant(new Lockstep({ kind: "reverse" })),
  fc.constant(new Lockstep({ kind: "expire" })),
  fc.constant(new Lockstep({ kind: "balance" })),
];

/** The system answers what the model answers, to any sequence of commands. */
const agrees = (newSystem: () => Service) =>
  fc.property(fc.commands(anyCommand), (commands) => {
    fc.modelRun(() => ({ model: { card: initialCard }, real: newSystem() }), commands);
  });
// #endregion

/** fast-check looking for a disagreement, with the chapter's seed and up to 1000 sequences. */
function lockstepRun(newSystem: () => Service): fc.RunDetails<[Iterable<fc.Command<Model, Service>>]> {
  return fc.check(agrees(newSystem), { seed: 27, numRuns: 1000 });
}

/** The report the chapter shows: the shrunk sequence and, command by command, both answers. */
function lockstepReport(newSystem: () => Service): string {
  const r = lockstepRun(newSystem);
  if (!r.failed) return `+++ OK, passed ${r.numRuns} tests.`;
  const found = r.counterexample?.[0];
  const commands: CardCommand[] = [];
  for (const c of found ?? []) {
    // fast-check wraps each command it ran; the wrapper keeps ours in `cmd`.
    const ours: unknown = Reflect.get(c, "cmd");
    if (ours instanceof Lockstep) commands.push(ours.command);
  }
  const expected = modelResponses(commands);
  const system = newSystem();
  const pad = (s: string, n: number) => s.padEnd(n);
  const lines = [`[${commands.map(commandToText).join(",")}]`, `${pad("command", 14)}${pad("model", 20)}system`];
  commands.forEach((c, i) => {
    const e = responseToText(expected[i] ?? { kind: "answer", answer: "ok" });
    const a = responseToText(system.handle(c));
    lines.push(`${pad(commandToText(c), 14)}${pad(e, 20)}${a}${e === a ? "" : "   <--"}`.trimEnd());
  });
  return lines.join("\n");
}

describe("the oracle", () => {
  test("first run: an expired card, found on the second sequence", () => {
    expect(lockstepReport(() => new v1.CardService())).toBe(outputInBook(chapter, "oraculo-1"));
    expect(lockstepRun(() => new v1.CardService()).numRuns).toBe(2);
  });

  test("second run: the double reversal, found on sequence 263", () => {
    expect(lockstepReport(() => new v2.CardService())).toBe(outputInBook(chapter, "oraculo-2"));
    expect(lockstepRun(() => new v2.CardService()).numRuns).toBe(263);
  });

  test("third run: they agree on 1000 sequences", () => {
    const r = lockstepRun(() => new v3.CardService());
    expect(r.failed).toBe(false);
    expect(r.numRuns).toBe(1000);
  });

  test("the model is total: it answers every command in every state", () => {
    const states: Card[] = [initialCard, { status: "sold", balance: 5, redeemed: [] }, { status: "sold", balance: 2, redeemed: [3] }, { status: "expired", balance: 2, redeemed: [3] }];
    const commands: CardCommand[] = [{ kind: "sell", amount: 1 }, { kind: "redeem", amount: 1 }, { kind: "reverse" }, { kind: "expire" }, { kind: "balance" }];
    for (const s of states) for (const c of commands) expect(modelStep(c, s).response).toBeDefined();
  });
});

// --- What the chapter shows ------------------------------------------------------------------

describe("what the chapter shows", () => {
  test("its code blocks are this code", () => {
    const shown: readonly (readonly [string, string])[] = [
      ["../cap27/giftcard.ts", "types"],
      ["../cap27/giftcard.ts", "step"],
      ["../cap27/giftcard.ts", "mutant"],
      ["../cap27/shell.ts", "decide"],
      ["../cap27/shell.ts", "commit"],
      ["../cap27/shell.ts", "two-branches"],
      ["../cap27/painter.ts", "painter"],
      ["../cap27/painter.ts", "play"],
      ["../cap27/card-model.ts", "model-step"],
      ["../cap27/nucleo.test.ts", "at-most-once"],
      ["../cap27/nucleo.test.ts", "shell-law"],
      ["../cap27/nucleo.test.ts", "gate"],
      ["../cap27/nucleo.test.ts", "lockstep"],
    ];
    for (const [file, id] of shown) {
      expect(blockInBook(chapter, id)).toBe(regionOf(file, id));
    }
  });

  test("its rejected blocks are the files in rechazados/", () => {
    for (const id of ["fifth-state", "core-reads-a-file", "core-logs"]) {
      const file = readFileSync(new URL(`./rechazados/${id}.ts`, import.meta.url), "utf8");
      expect(blockInBook(chapter, id)).toBe(file.split("\n").slice(1).join("\n").trimEnd());
    }
  });

  test("the fragments it shows of other files are in those files, line by line", () => {
    const fragments: readonly (readonly [string, string])[] = [
      ["world", "../../rune/src/world.ts"],
      ["reverse-v1", "./service/v1.ts"],
      ["arreglos", "./service/v3.ts"],
    ];
    for (const [id, file] of fragments) {
      const lines = readFileSync(new URL(file, import.meta.url), "utf8")
        .split("\n")
        .map((l) => l.trim());
      for (const line of blockInBook(chapter, id).split("\n")) {
        if (line.trim() !== "") expect(lines, `block ${id}`).toContain(line.trim());
      }
    }
  });
});
