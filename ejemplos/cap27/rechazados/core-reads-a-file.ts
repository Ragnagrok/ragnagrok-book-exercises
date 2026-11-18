// espera: TS2307
// The core reads the expiry policy from a file "because it was easier".
import { readFileSync } from "node:fs";

export function expiryDays(): number {
  return Number(readFileSync("policy.txt", "utf8"));
}
