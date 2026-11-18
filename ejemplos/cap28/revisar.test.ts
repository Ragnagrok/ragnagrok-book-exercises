/// <reference types="node" />
// Chapter 28's diffs are real: git writes them here (see git.ts), and these tests check that
// the chapter, the exercises' statements and the judge of exercise 03 show exactly that text.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { Failure, sameValue } from "rune";
import { extraerBloques } from "../../interactivo/src/bloques.ts";
import { outputInBook } from "../libro.ts";
import { change, diffOf, fileNextTo, logOf, type Tree } from "./git.ts";
import * as before from "./cambios/redeem-all/before/src/card.ts";
import * as after from "./cambios/redeem-all/after/src/card.ts";
import * as refactorBefore from "./cambios/refactor/before/core/giftcard.ts";
import * as refactorAfter from "./cambios/refactor/after/core/giftcard.ts";
import { agentStep, bookStep } from "../../ejercicios/cap28-revisar-un-cambio/01-el-test-que-el-cambio-rompe/judge.ts";
import { diffs } from "../../ejercicios/cap28-revisar-un-cambio/03-la-compuerta/judge.ts";

const chapter = "28-revisar-un-cambio.md";

const codes: readonly refactorBefore.Code[] = ["available", "sold", "redeemed", "expired"];
const events: readonly refactorBefore.Event[] = ["sale", "redemption", "expiry"];

const service = (version: string): Tree => new Map([["src/service.ts", fileNextTo(`../cap27/service/${version}.ts`)]]);

function diffOfChange(name: string): string {
  const c = change(name);
  return diffOf(c.before, c.after);
}

/** The only ```diff block of an exercise's statement. */
function diffInStatement(exercise: string): string {
  const text = readFileSync(new URL(`../../ejercicios/cap28-revisar-un-cambio/${exercise}/enunciado.md`, import.meta.url), "utf8");
  const found = extraerBloques(text).filter((b) => b.info === "diff");
  expect(found.length).toBe(1);
  return found[0]?.contenido ?? "";
}

describe("the diffs the chapter shows are what git writes", () => {
  test("the two fixes of chapter 27's service", () => {
    expect(diffOf(service("v1"), service("v2"))).toBe(outputInBook(chapter, "arreglo-1"));
    expect(diffOf(service("v2"), service("v3"))).toBe(outputInBook(chapter, "arreglo-2"));
  });

  test("the agent's redeemAll", () => {
    expect(diffOfChange("redeem-all")).toBe(outputInBook(chapter, "redeem-all"));
  });

  test("the log of the branch with the two fixes", () => {
    const log = logOf([
      { message: "Gift card service", tree: service("v1") },
      { message: "Reverse: an expired card isn't touched", tree: service("v2") },
      { message: "Reverse: only redemptions not yet reversed", tree: service("v3") },
    ]);
    expect(log).toBe(outputInBook(chapter, "log"));
  });
});

describe("the exercises show what git writes", () => {
  test("exercise 01: the refactor of the core", () => {
    expect(diffInStatement("01-el-test-que-el-cambio-rompe")).toBe(diffOfChange("refactor"));
  });

  test("exercise 02: the agent's redeemAll", () => {
    expect(diffInStatement("02-el-chequeo-borrado")).toBe(diffOfChange("redeem-all"));
  });

  test("exercise 02: agent.ts is the src/card.ts of the diff", () => {
    const agent = readFileSync(new URL("../../ejercicios/cap28-revisar-un-cambio/02-el-chequeo-borrado/agent.ts", import.meta.url), "utf8");
    expect(agent.endsWith(fileNextTo("cambios/redeem-all/after/src/card.ts"))).toBe(true);
  });

  test("exercise 03: the judge's diffs", () => {
    const expected: Record<string, string> = { "oracle-fix": diffOf(service("v1"), service("v2")) };
    for (const name of ["redeem-all", "refactor", "add-test", "hole", "changed-expected", "reword"]) expected[name] = diffOfChange(name);
    expect(diffs).toEqual(expected);
  });

  test("exercise 01: the judge's two cores are the files of the diff", () => {
    for (const code of codes) {
      for (const event of events) {
        expect(sameValue(bookStep(code, event), refactorBefore.step(code, event))).toBe(true);
        expect(sameValue(agentStep(code, event), refactorAfter.step(code, event))).toBe(true);
      }
    }
  });
});

describe("what the chapter says about the agent's change", () => {
  const card = after.sell(after.newCard, 100);

  test("after the change, a redemption of -50 adds 50 cents", () => {
    expect(after.redeem(card, -50).balance).toBe(150);
  });

  test("before the change, it failed", () => {
    expect(() => before.redeem(before.sell(before.newCard, 100), -50)).toThrow(Failure);
  });

  test("the refactor changes two of the twelve combinations: a redeemed or expired code that expires", () => {
    const changed: string[] = [];
    for (const code of codes) {
      for (const event of events) {
        if (!sameValue(refactorBefore.step(code, event), refactorAfter.step(code, event))) changed.push(`${code} ${event}`);
      }
    }
    expect(changed).toEqual(["redeemed expiry", "expired expiry"]);
  });
});
