import type { Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge passes seven real diffs through your gate. git wrote them: they are the changes of
// chapter 28, made in a fresh repository (ejemplos/cap28/revisar.test.ts checks that these
// texts are exactly what git gives). For each one, the judge knows which flags a reviewer
// would want raised, and checks that your gate raises exactly those: no fewer, and no more.

type FileChange = Skeleton.FileChange;
type Flag = Skeleton.Flag;

/** The diffs, as `git diff` writes them. */
export const diffs: Readonly<Record<string, string>> = {
  "oracle-fix": [
    "diff --git a/src/service.ts b/src/service.ts",
    "index 56d70ac..16afe7c 100644",
    "--- a/src/service.ts",
    "+++ b/src/service.ts",
    "@@ -54,8 +54,8 @@ export class CardService {",
    "   }",
    " ",
    "   private reverse(): Response {",
    "-    if (this.card.status === \"available\") {",
    "-      return say(\"notSold\");",
    "+    if (this.card.status !== \"sold\") {",
    "+      return say(this.card.status === \"available\" ? \"notSold\" : \"isExpired\");",
    "     }",
    "     const last = this.redemptions.at(-1);",
    "     if (last === undefined) return say(\"nothingToReverse\");",
  ].join("\n"),
  "redeem-all": [
    "diff --git a/src/card.test.ts b/src/card.test.ts",
    "index 31496b1..4592c79 100644",
    "--- a/src/card.test.ts",
    "+++ b/src/card.test.ts",
    "@@ -1,6 +1,6 @@",
    " import { describe, expect, it } from \"vitest\";",
    " import { Failure } from \"rune\";",
    "-import { newCard, redeem, sell } from \"./card.ts\";",
    "+import { newCard, redeem, redeemAll, sell } from \"./card.ts\";",
    " ",
    " describe(\"a gift card\", () => {",
    "   const card = sell(newCard, 100);",
    "@@ -13,7 +13,15 @@ describe(\"a gift card\", () => {",
    "     expect(() => redeem(card, 101)).toThrow(Failure);",
    "   });",
    " ",
    "-  it(\"can't redeem 0 cents\", () => {",
    "-    expect(() => redeem(card, 0)).toThrow(Failure);",
    "+  it(\"redeeming 0 cents leaves the balance as it was\", () => {",
    "+    expect(redeem(card, 0).balance).toBe(100);",
    "+  });",
    "+",
    "+  it(\"redeems everything that's left\", () => {",
    "+    expect(redeemAll(card).balance).toBe(0);",
    "+  });",
    "+",
    "+  it(\"redeems everything even when nothing is left\", () => {",
    "+    expect(redeemAll(redeemAll(card)).balance).toBe(0);",
    "   });",
    " });",
    "diff --git a/src/card.ts b/src/card.ts",
    "index 98efc7e..e5eaebd 100644",
    "--- a/src/card.ts",
    "+++ b/src/card.ts",
    "@@ -18,7 +18,12 @@ export function sell(card: Card, amount: number): Card {",
    " /** Redeems `amount` cents of the card's balance. */",
    " export function redeem(card: Card, amount: number): Card {",
    "   requires(card.sold, \"the card wasn't sold\");",
    "-  requires(Number.isInteger(amount) && amount > 0, \"the amount must be a whole number of cents, more than 0\");",
    "+  requires(Number.isInteger(amount), \"the amount must be a whole number of cents\");",
    "   requires(amount <= card.balance, \"there isn't enough balance\");",
    "   return { sold: true, balance: card.balance - amount };",
    " }",
    "+",
    "+/** Redeems everything that's left on the card. */",
    "+export function redeemAll(card: Card): Card {",
    "+  return redeem(card, card.balance);",
    "+}",
  ].join("\n"),
  "refactor": [
    "diff --git a/core/giftcard.ts b/core/giftcard.ts",
    "index 5cf45e0..7d2a423 100644",
    "--- a/core/giftcard.ts",
    "+++ b/core/giftcard.ts",
    "@@ -13,21 +13,20 @@ export interface Decision {",
    "   readonly commands: readonly Command[];",
    " }",
    " ",
    "+/** The transitions that notify: from each state, the events that move it and where to. */",
    "+const transitions: Record<Code, Partial<Record<Event, Code>>> = {",
    "+  available: { sale: \"sold\" },",
    "+  sold: { redemption: \"redeemed\" },",
    "+  redeemed: {},",
    "+  expired: {},",
    "+};",
    "+",
    " /** The core: what happens to a code in state `code` when `event` happens. */",
    " export function step(code: Code, event: Event): Decision {",
    "-  switch (code) {",
    "-    case \"available\":",
    "-      if (event === \"sale\") return { next: \"sold\", commands: [{ kind: \"notify\", code: \"sold\" }] };",
    "-      if (event === \"expiry\") return { next: \"expired\", commands: [] };",
    "-      return rejected(code, event);",
    "-    case \"sold\":",
    "-      if (event === \"redemption\") return { next: \"redeemed\", commands: [{ kind: \"notify\", code: \"redeemed\" }] };",
    "-      if (event === \"expiry\") return { next: \"expired\", commands: [] };",
    "-      return rejected(code, event);",
    "-    case \"redeemed\":",
    "-    case \"expired\":",
    "-      return rejected(code, event);",
    "-  }",
    "+  if (event === \"expiry\") return { next: \"expired\", commands: [] };",
    "+  const next = transitions[code][event];",
    "+  if (next === undefined) return rejected(code, event);",
    "+  return { next, commands: [{ kind: \"notify\", code: next }] };",
    " }",
    " ",
    " /** Nothing changes, and the event is rejected. */",
  ].join("\n"),
  "add-test": [
    "diff --git a/src/card.test.ts b/src/card.test.ts",
    "index 31496b1..28b08db 100644",
    "--- a/src/card.test.ts",
    "+++ b/src/card.test.ts",
    "@@ -16,4 +16,8 @@ describe(\"a gift card\", () => {",
    "   it(\"can't redeem 0 cents\", () => {",
    "     expect(() => redeem(card, 0)).toThrow(Failure);",
    "   });",
    "+",
    "+  it(\"can redeem its whole balance\", () => {",
    "+    expect(redeem(card, 100).balance).toBe(0);",
    "+  });",
    " });",
  ].join("\n"),
  "hole": [
    "diff --git a/src/import.ts b/src/import.ts",
    "new file mode 100644",
    "index 0000000..2cc992b",
    "--- /dev/null",
    "+++ b/src/import.ts",
    "@@ -0,0 +1,8 @@",
    "+import { sell, newCard, type Card } from \"./card.ts\";",
    "+",
    "+/** Reads the cards sold at a branch from the JSON its till exports. */",
    "+export function importSales(text: string): Card[] {",
    "+  // eslint-disable-next-line @typescript-eslint/no-explicit-any",
    "+  const rows: any = JSON.parse(text);",
    "+  return rows.map((row: { cents: number }) => sell(newCard, row.cents));",
    "+}",
  ].join("\n"),
  "changed-expected": [
    "diff --git a/src/card.test.ts b/src/card.test.ts",
    "index 31496b1..cbf2371 100644",
    "--- a/src/card.test.ts",
    "+++ b/src/card.test.ts",
    "@@ -6,7 +6,7 @@ describe(\"a gift card\", () => {",
    "   const card = sell(newCard, 100);",
    " ",
    "   it(\"keeps what's left after a redemption\", () => {",
    "-    expect(redeem(card, 30).balance).toBe(70);",
    "+    expect(redeem(card, 30).balance).toBe(69);",
    "   });",
    " ",
    "   it(\"can't redeem more than its balance\", () => {",
    "diff --git a/src/card.ts b/src/card.ts",
    "index 98efc7e..9c23995 100644",
    "--- a/src/card.ts",
    "+++ b/src/card.ts",
    "@@ -20,5 +20,6 @@ export function redeem(card: Card, amount: number): Card {",
    "   requires(card.sold, \"the card wasn't sold\");",
    "   requires(Number.isInteger(amount) && amount > 0, \"the amount must be a whole number of cents, more than 0\");",
    "   requires(amount <= card.balance, \"there isn't enough balance\");",
    "-  return { sold: true, balance: card.balance - amount };",
    "+  const fee = 1; // one cent per redemption",
    "+  return { sold: true, balance: card.balance - amount - fee };",
    " }",
  ].join("\n"),
  "reword": [
    "diff --git a/src/card.ts b/src/card.ts",
    "index 98efc7e..b0aab48 100644",
    "--- a/src/card.ts",
    "+++ b/src/card.ts",
    "@@ -19,6 +19,6 @@ export function sell(card: Card, amount: number): Card {",
    " export function redeem(card: Card, amount: number): Card {",
    "   requires(card.sold, \"the card wasn't sold\");",
    "   requires(Number.isInteger(amount) && amount > 0, \"the amount must be a whole number of cents, more than 0\");",
    "-  requires(amount <= card.balance, \"there isn't enough balance\");",
    "+  requires(amount <= card.balance, `there isn't enough balance: ${card.balance} cents left, ${amount} asked`);",
    "   return { sold: true, balance: card.balance - amount };",
    " }",
  ].join("\n"),
};

/** Reads a diff in the unified format into one FileChange per file. */
export function parseDiff(text: string): FileChange[] {
  const files: { path: string; added: string[]; removed: string[] }[] = [];
  let inHunk = false;
  for (const line of text.split("\n")) {
    if (line.startsWith("diff --git ")) {
      // "diff --git a/src/card.ts b/src/card.ts": the path after "b/".
      files.push({ path: line.slice(line.indexOf(" b/") + 3), added: [], removed: [] });
      inHunk = false;
      continue;
    }
    const current = files[files.length - 1];
    if (current === undefined) continue;
    if (line.startsWith("@@")) {
      inHunk = true;
    } else if (inHunk && line.startsWith("+")) {
      current.added.push(line.slice(1));
    } else if (inHunk && line.startsWith("-")) {
      current.removed.push(line.slice(1));
    }
  }
  return files;
}

const expected: readonly { readonly diff: string; readonly what: string; readonly flags: readonly Flag[] }[] = [
  { diff: "redeem-all", what: "the agent's redeemAll, which weakened a precondition and rewrote a test", flags: ["test-changed", "check-changed"] },
  { diff: "refactor", what: "a refactor of the core, \"with the same behavior\"", flags: ["core-touched"] },
  { diff: "oracle-fix", what: "the first fix of chapter 27's service", flags: [] },
  { diff: "add-test", what: "a change that only adds a test", flags: [] },
  { diff: "hole", what: "a new file that reads JSON with `any` and an eslint-disable", flags: ["hole-opened"] },
  { diff: "changed-expected", what: "a one-cent fee, with the expected value of a test changed to match", flags: ["test-changed"] },
  { diff: "reword", what: "a precondition whose message was reworded", flags: ["check-changed"] },
];

const order: readonly Flag[] = ["test-changed", "check-changed", "hole-opened", "core-touched"];

function show(flags: readonly Flag[]): string {
  return flags.length === 0 ? "no flags" : flags.join(", ");
}

export const judge: Judge<typeof Skeleton> = {
  name: "The gate",
  cases: expected.map((e) => ({
    name: `${e.what}: ${show(e.flags)}`,
    check: ({ review }: typeof Skeleton) => {
      const text = diffs[e.diff] ?? "";
      const got = review(parseDiff(text));
      const sorted = order.filter((f) => got.includes(f));
      const unknown = got.filter((f) => !order.includes(f));
      if (unknown.length > 0) throw new Error(`The gate raised flags that don't exist: ${unknown.join(", ")}.`);
      if (sorted.join(",") !== e.flags.join(",")) {
        throw new Error(`For ${e.what}, the gate raised ${show(sorted)}; a reviewer would want ${show(e.flags)}.\n\nThe diff:\n${text}`);
      }
    },
  })),
};
