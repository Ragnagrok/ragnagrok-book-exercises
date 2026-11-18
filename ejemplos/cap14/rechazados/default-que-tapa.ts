// espera: eslint @typescript-eslint/switch-exhaustiveness-check
// A `default` that covers "paid" and also, without saying so, "voided". It compiles; the
// book's lint rejects it.
type Status = "draft" | "issued" | "paid" | "voided";

export function label(status: Status): string {
  switch (status) {
    case "draft":
      return "draft";
    case "issued":
      return "to be paid";
    default:
      return "paid";
  }
}
