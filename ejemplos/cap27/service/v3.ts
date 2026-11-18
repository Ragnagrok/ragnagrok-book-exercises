// The "real system": a toy gift card service, ported from app/index.php of
// github.com/Ragnagrok/an-oracle-that-never-ships. It keeps its data the way the database
// does there: one row for the card and a table of redemptions. v1.ts has two bugs on purpose;
// v2.ts and v3.ts are the same file after each fix (chapter 28 shows them as diffs).

import type { Answer, CardCommand, Response } from "../card-model.ts";

interface CardRow {
  status: "available" | "sold" | "expired";
  balance: number;
}

interface Redemption {
  readonly amount: number;
  reversed: boolean;
}

const say = (answer: Answer): Response => ({ kind: "answer", answer });

export class CardService {
  private readonly card: CardRow = { status: "available", balance: 0 };
  private readonly redemptions: Redemption[] = [];

  /** One command, one request. */
  handle(command: CardCommand): Response {
    switch (command.kind) {
      case "balance":
        return { kind: "funds", amount: this.card.balance };
      case "sell":
        return this.sell(command.amount);
      case "redeem":
        return this.redeem(command.amount);
      case "reverse":
        return this.reverse();
      case "expire":
        return this.expire();
    }
  }

  private sell(amount: number): Response {
    if (this.card.status !== "available") return say("alreadySold");
    this.card.status = "sold";
    this.card.balance = amount;
    return say("ok");
  }

  private redeem(amount: number): Response {
    if (this.card.status === "available") return say("notSold");
    if (this.card.status === "expired") return say("isExpired");
    if (amount > this.card.balance) return say("insufficient");
    this.card.balance -= amount;
    this.redemptions.push({ amount, reversed: false });
    return say("ok");
  }

  private reverse(): Response {
    if (this.card.status !== "sold") {
      return say(this.card.status === "available" ? "notSold" : "isExpired");
    }
    const last = this.redemptions.filter((r) => !r.reversed).at(-1);
    if (last === undefined) return say("nothingToReverse");
    this.card.balance += last.amount;
    last.reversed = true;
    return say("ok");
  }

  private expire(): Response {
    if (this.card.status !== "sold") return say(this.card.status === "available" ? "notSold" : "isExpired");
    this.card.status = "expired";
    return say("ok");
  }
}
