// Chapter 23: the outputs the chapter shows, computed. checks.test.ts compares each one with
// the chapter's ```text salida=…``` block.
import { counterexample, looksRight, satisfiesProperties, show, typechecks, upToSize, type Expr } from "./prune.ts";

const verdict = (p: Expr): string => {
  const n = counterexample(p, 100_000);
  return n === undefined ? "right up to 100000" : `wrong at x = ${n}`;
};
const row = (left: string, right: string): string => `${left.padEnd(26)}${right}`;

/** The ratchet: how many candidates each filter leaves. */
export function ratchet(): string {
  const candidates = upToSize(7);
  const typed = candidates.filter(typechecks);
  const tried = typed.filter((p) => looksRight(p, [0, 1, 2]));
  const specified = tried.filter(satisfiesProperties);
  const wrong = (ps: readonly Expr[]): number => ps.filter((p) => counterexample(p, 1000) !== undefined).length;
  return [
    `${candidates.length} candidates up to size 7`,
    `${typed.length} typecheck`,
    `${tried.length} also pass 0, 1, 2; ${wrong(tried)} of them are wrong`,
    `${specified.length} also satisfy the properties; ${wrong(specified)} of them are wrong`,
  ].join("\n");
}

/** The first program the vibecoding filter accepts, for each number of inputs tried, and the spec's. */
export function firstAccepted(): string {
  const typed = upToSize(7).filter(typechecks);
  const lines = [3, 4, 5].map((k) => {
    const tried = Array.from({ length: k }, (_, i) => i);
    const p = typed.find((q) => looksRight(q, tried));
    return p === undefined ? `tried 0..${k - 1}: none` : row(`tried 0..${k - 1}:  ${show(p)}`, verdict(p));
  });
  const spec = typed.find((q) => looksRight(q, [0, 1, 2]) && satisfiesProperties(q));
  lines.push(spec === undefined ? "spec: none" : row(`spec:        ${show(spec)}`, verdict(spec)));
  return lines.join("\n");
}

/** Some of the programs that pass 0, 1 and 2 and are wrong, chosen by hand from the list. */
export const chosen: readonly string[] = ["!(x === 1)", "x === 0 || x === 2", "x < 1 || 1 < x", "3 % (x + 1) === 0", "(x % 3) % 2 === 0"];

export function someWrong(): string {
  const tried = upToSize(7).filter((p) => typechecks(p) && looksRight(p, [0, 1, 2]));
  return chosen
    .map((text) => {
      const p = tried.find((q) => show(q) === text);
      return p === undefined ? `${text}: not among them` : row(text, verdict(p));
    })
    .join("\n");
}

/** Where the 78 wrong ones fail first: how many at each x. */
export function whereTheyFail(): ReadonlyMap<number, number> {
  const tried = upToSize(7).filter((p) => typechecks(p) && looksRight(p, [0, 1, 2]));
  const at = new Map<number, number>();
  for (const p of tried) {
    const n = counterexample(p, 1000);
    if (n !== undefined) at.set(n, (at.get(n) ?? 0) + 1);
  }
  return at;
}
