import { describe, expect, it } from "vitest";
import { Failure } from "rune";
import { newCard, redeem, redeemAll, sell } from "./card.ts";

describe("a gift card", () => {
  const card = sell(newCard, 100);

  it("keeps what's left after a redemption", () => {
    expect(redeem(card, 30).balance).toBe(70);
  });

  it("can't redeem more than its balance", () => {
    expect(() => redeem(card, 101)).toThrow(Failure);
  });

  it("redeeming 0 cents leaves the balance as it was", () => {
    expect(redeem(card, 0).balance).toBe(100);
  });

  it("redeems everything that's left", () => {
    expect(redeemAll(card).balance).toBe(0);
  });

  it("redeems everything even when nothing is left", () => {
    expect(redeemAll(redeemAll(card)).balance).toBe(0);
  });
});
