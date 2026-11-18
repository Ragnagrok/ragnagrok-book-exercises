import { describe, expect, it } from "vitest";
import { Failure } from "rune";
import { newCard, redeem, sell } from "./card.ts";

describe("a gift card", () => {
  const card = sell(newCard, 100);

  it("keeps what's left after a redemption", () => {
    expect(redeem(card, 30).balance).toBe(70);
  });

  it("can't redeem more than its balance", () => {
    expect(() => redeem(card, 101)).toThrow(Failure);
  });

  it("can't redeem 0 cents", () => {
    expect(() => redeem(card, 0)).toThrow(Failure);
  });
});
