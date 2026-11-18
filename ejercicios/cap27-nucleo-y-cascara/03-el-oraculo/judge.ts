import fc from "fast-check";
import { sameValue, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// This judge puts your model in lockstep with four services that agents wrote: it generates
// sequences of commands, sends each one to your model and to the service, and compares the
// answers one by one. The right service has to agree with your model on every sequence; each
// of the other three has a bug, and your model has to disagree with it on some sequence.
// The services keep their data the way a database would: a row for the card and a list of
// redemptions, each marked when it's reversed.

type Card = Skeleton.Card;
type CardCommand = Skeleton.CardCommand;
type Response = Skeleton.Response;
type Answer = Skeleton.Answer;
type Model = typeof Skeleton.model;

const say = (answer: Answer): Response => ({ kind: "answer", answer });

interface Bugs {
  /** Reverse only checks that the card isn't available, so it reverses on an expired card. */
  readonly reverseOnExpired: boolean;
  /** Reverse takes the last redemption even if it was already reversed. */
  readonly doubleReverse: boolean;
  /** Redeem says "insufficient" when asked for the whole balance. */
  readonly wholeBalance: boolean;
}

class Service {
  private status: Skeleton.Status = "available";
  private balance = 0;
  private readonly redemptions: { readonly amount: number; reversed: boolean }[] = [];

  constructor(private readonly bugs: Bugs) {}

  handle(c: CardCommand): Response {
    switch (c.kind) {
      case "balance":
        return { kind: "funds", amount: this.balance };
      case "sell":
        if (this.status !== "available") return say("alreadySold");
        this.status = "sold";
        this.balance = c.amount;
        return say("ok");
      case "redeem":
        if (this.status === "available") return say("notSold");
        if (this.status === "expired") return say("isExpired");
        if (this.bugs.wholeBalance ? c.amount >= this.balance : c.amount > this.balance) return say("insufficient");
        this.balance -= c.amount;
        this.redemptions.push({ amount: c.amount, reversed: false });
        return say("ok");
      case "reverse": {
        if (this.status === "available") return say("notSold");
        if (this.status === "expired" && !this.bugs.reverseOnExpired) return say("isExpired");
        const candidates = this.bugs.doubleReverse ? this.redemptions : this.redemptions.filter((r) => !r.reversed);
        const last = candidates.at(-1);
        if (last === undefined) return say("nothingToReverse");
        this.balance += last.amount;
        last.reversed = true;
        return say("ok");
      }
      case "expire":
        if (this.status !== "sold") return say(this.status === "available" ? "notSold" : "isExpired");
        this.status = "expired";
        return say("ok");
    }
  }
}

/** Every sequence starts with a new card. */
const newCard: Card = { status: "available", balance: 0, redeemed: [] };

const noBugs: Bugs = { reverseOnExpired: false, doubleReverse: false, wholeBalance: false };

const amount = fc.integer({ min: 1, max: 20 });
const command: fc.Arbitrary<CardCommand> = fc.oneof(
  amount.map((n): CardCommand => ({ kind: "sell", amount: n })),
  amount.map((n): CardCommand => ({ kind: "redeem", amount: n })),
  fc.constant<CardCommand>({ kind: "reverse" }),
  fc.constant<CardCommand>({ kind: "expire" }),
  fc.constant<CardCommand>({ kind: "balance" }),
);

function show(c: CardCommand): string {
  return c.kind === "sell" || c.kind === "redeem" ? `${c.kind} ${c.amount}` : c.kind;
}

function showResponse(r: Response): string {
  return r.kind === "funds" ? `funds ${r.amount}` : r.answer;
}

/** The first command where the model and the service answer differently, if any. */
function disagreement(model: Model, bugs: Bugs, commands: readonly CardCommand[]): string | undefined {
  const service = new Service(bugs);
  let card = newCard;
  for (let i = 0; i < commands.length; i++) {
    const c = commands[i];
    if (c === undefined) break;
    const expected = model(c, card);
    card = expected.card;
    const actual = service.handle(c);
    if (!sameValue(actual, expected.response)) {
      const so = commands.slice(0, i + 1).map(show).join(", ");
      return `after [${so}], your model answers ${showResponse(expected.response)} and the service answers ${showResponse(actual)}`;
    }
  }
  return undefined;
}

/** Searches for a sequence where they disagree. */
function search(model: Model, bugs: Bugs): string | undefined {
  const r = fc.check(
    fc.property(fc.array(command, { maxLength: 12 }), (commands) => disagreement(model, bugs, commands) === undefined),
    { seed: 27, numRuns: 2000 },
  );
  const found = r.counterexample?.[0];
  return r.failed && found !== undefined ? (disagreement(model, bugs, found) ?? "a disagreement") : undefined;
}

function deepFreeze(card: Card): Card {
  Object.freeze(card.redeemed);
  return Object.freeze(card);
}

const buggy: readonly { readonly what: string; readonly bugs: Bugs }[] = [
  { what: "reverses a redemption on an expired card", bugs: { ...noBugs, reverseOnExpired: true } },
  { what: "reverses the same redemption twice", bugs: { ...noBugs, doubleReverse: true } },
  { what: "doesn't let a customer redeem the whole balance", bugs: { ...noBugs, wholeBalance: true } },
];

export const judge: Judge<typeof Skeleton> = {
  name: "The oracle",
  cases: [
    {
      name: "the model is pure: it doesn't change the card it receives",
      check: ({ model }) => {
        const cards: Card[] = [
          { status: "available", balance: 0, redeemed: [] },
          { status: "sold", balance: 7, redeemed: [3] },
          { status: "expired", balance: 7, redeemed: [3] },
        ];
        const commands: CardCommand[] = [{ kind: "sell", amount: 5 }, { kind: "redeem", amount: 2 }, { kind: "reverse" }, { kind: "expire" }, { kind: "balance" }];
        for (const card of cards) {
          for (const c of commands) {
            const copy = JSON.stringify(card);
            try {
              model(c, deepFreeze({ ...card, redeemed: [...card.redeemed] }));
            } catch (e) {
              if (e instanceof TypeError) throw new Error(`On ${show(c)} with a ${card.status} card, the model tried to change the card it received.`);
              throw e;
            }
            if (JSON.stringify(card) !== copy) throw new Error(`On ${show(c)}, the model changed the card it received.`);
          }
        }
      },
    },
    {
      name: "your model and the right service answer the same to every sequence",
      check: ({ model }) => {
        const found = search(model, noBugs);
        if (found !== undefined) throw new Error(`They disagree: ${found}. One of the two doesn't follow the rules of enunciado.md.`);
      },
    },
    ...buggy.map((b) => ({
      name: `your model catches the service that ${b.what}`,
      check: ({ model }: typeof Skeleton) => {
        if (search(model, b.bugs) === undefined) {
          throw new Error(`On 2000 generated sequences, your model agrees with a service that ${b.what}.`);
        }
      },
    })),
  ],
};
