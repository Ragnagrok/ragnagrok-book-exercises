// espera: TS2366
// Somebody adds a fifth state and forgets to say what happens with it.
type Code = "available" | "sold" | "redeemed" | "expired" | "cancelled";
type Event = "sale" | "redemption" | "expiry";
type Command = { readonly kind: "notify"; readonly code: Code } | { readonly kind: "reject"; readonly event: Event };
interface Decision {
  readonly next: Code;
  readonly commands: readonly Command[];
}

function rejected(code: Code, event: Event): Decision {
  return { next: code, commands: [{ kind: "reject", event }] };
}

export function step(code: Code, event: Event): Decision {
  switch (code) {
    case "available":
      if (event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "sold":
      if (event === "redemption") return { next: "redeemed", commands: [{ kind: "notify", code: "redeemed" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "redeemed":
    case "expired":
      return rejected(code, event);
  }
}
