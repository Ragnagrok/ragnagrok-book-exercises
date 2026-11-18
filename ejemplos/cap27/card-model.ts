// The model of a gift card: an oracle that never ships. Ported from the Haskell of
// github.com/Ragnagrok/an-oracle-that-never-ships (model/Model.hs). It never answers a real
// customer: its only job is to say what the real system should answer.

// #region model-types
export type Status = "available" | "sold" | "expired";

export interface Card {
  readonly status: Status;
  readonly balance: number;
  /** The redemptions not yet reversed, the most recent first. */
  readonly redeemed: readonly number[];
}

export type CardCommand =
  | { readonly kind: "sell"; readonly amount: number }
  | { readonly kind: "redeem"; readonly amount: number }
  | { readonly kind: "reverse" }
  | { readonly kind: "expire" }
  | { readonly kind: "balance" };

export type Answer = "ok" | "insufficient" | "notSold" | "alreadySold" | "isExpired" | "nothingToReverse";

export type Response = { readonly kind: "funds"; readonly amount: number } | { readonly kind: "answer"; readonly answer: Answer };
// #endregion

export const initialCard: Card = { status: "available", balance: 0, redeemed: [] };

const say = (answer: Answer): Response => ({ kind: "answer", answer });

// #region model-step
export interface Outcome {
  readonly response: Response;
  readonly card: Card;
}

/** What the card answers to `command`, and how it's left. */
export function modelStep(command: CardCommand, card: Card): Outcome {
  if (command.kind === "balance") return { response: { kind: "funds", amount: card.balance }, card };
  switch (card.status) {
    case "available":
      if (command.kind === "sell") return { response: say("ok"), card: { status: "sold", balance: command.amount, redeemed: [] } };
      return { response: say("notSold"), card };
    case "sold":
      return onSold(command, card);
    case "expired":
      // An expired card isn't touched: no redemptions, no reversals.
      if (command.kind === "sell") return { response: say("alreadySold"), card };
      return { response: say("isExpired"), card };
  }
}

function onSold(command: Exclude<CardCommand, { kind: "balance" }>, card: Card): Outcome {
  switch (command.kind) {
    case "sell":
      return { response: say("alreadySold"), card };
    case "redeem":
      if (command.amount > card.balance) return { response: say("insufficient"), card };
      return { response: say("ok"), card: { ...card, balance: card.balance - command.amount, redeemed: [command.amount, ...card.redeemed] } };
    case "reverse": {
      const [last, ...rest] = card.redeemed;
      if (last === undefined) return { response: say("nothingToReverse"), card };
      return { response: say("ok"), card: { ...card, balance: card.balance + last, redeemed: rest } };
    }
    case "expire":
      return { response: say("ok"), card: { ...card, status: "expired" } };
  }
}
// #endregion

/** What the model answers to a whole sequence, starting from a new card. */
export function modelResponses(commands: readonly CardCommand[]): Response[] {
  let card = initialCard;
  const out: Response[] = [];
  for (const c of commands) {
    const r = modelStep(c, card);
    out.push(r.response);
    card = r.card;
  }
  return out;
}

/** A command as the reports show it: "Sell 1", "Reverse". */
export function commandToText(c: CardCommand): string {
  switch (c.kind) {
    case "sell":
      return `Sell ${c.amount}`;
    case "redeem":
      return `Redeem ${c.amount}`;
    case "reverse":
      return "Reverse";
    case "expire":
      return "Expire";
    case "balance":
      return "Balance";
  }
}

/** A response as the reports show it: "Ok", "Funds 3", "NothingToReverse". */
export function responseToText(r: Response): string {
  if (r.kind === "funds") return `Funds ${r.amount}`;
  return r.answer.charAt(0).toUpperCase() + r.answer.slice(1);
}
