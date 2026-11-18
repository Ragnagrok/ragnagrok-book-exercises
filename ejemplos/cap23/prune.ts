// Chapter 23: generate and prune. A port to TypeScript of the "ratchet" in
// github.com/Ragnagrok/building-or-pruning-the-infinite (src/Expr.hs and src/Search.hs): a tiny
// language of candidate programs for "is x even?", every program of it up to a size, and the
// filters that prune them. Same constructors, same order, same counts.

// #region expr
/** A candidate program: an expression over one variable, `x`, a whole number. */
export type Expr =
  | { readonly kind: "x" }
  | { readonly kind: "literal"; readonly value: number }
  | { readonly kind: "not"; readonly operand: Expr }
  | { readonly kind: Operator; readonly left: Expr; readonly right: Expr };

export type Operator = "+" | "%" | "===" | "<" | "&&" | "||";
// #endregion

const operators: readonly Operator[] = ["+", "%", "===", "<", "&&", "||"];

/** The type of an expression, or `undefined` if it doesn't have one (like `!2`). */
export function typeOf(e: Expr): "number" | "boolean" | undefined {
  switch (e.kind) {
    case "x":
    case "literal":
      return "number";
    case "not":
      return typeOf(e.operand) === "boolean" ? "boolean" : undefined;
    case "+":
    case "%":
      return typeOf(e.left) === "number" && typeOf(e.right) === "number" ? "number" : undefined;
    case "===":
    case "<":
      return typeOf(e.left) === "number" && typeOf(e.right) === "number" ? "boolean" : undefined;
    case "&&":
    case "||":
      return typeOf(e.left) === "boolean" && typeOf(e.right) === "boolean" ? "boolean" : undefined;
  }
}

/** Whether it's a candidate for "is x even?": an expression whose value is a boolean. */
export function typechecks(e: Expr): boolean {
  return typeOf(e) === "boolean";
}

function num(e: Expr, x: number): number {
  switch (e.kind) {
    case "x":
      return x;
    case "literal":
      return e.value;
    case "+":
      return num(e.left, x) + num(e.right, x);
    case "%": {
      // As in the repo: `x % 0` is taken to be 0, so every candidate gives an answer.
      const d = num(e.right, x);
      return d === 0 ? 0 : num(e.left, x) % d;
    }
    case "not":
    case "===":
    case "<":
    case "&&":
    case "||":
      throw new Error("not a number: the expression doesn't typecheck");
  }
}

/** What a candidate that typechecks answers for `x`. */
export function evaluate(e: Expr, x: number): boolean {
  switch (e.kind) {
    case "not":
      return !evaluate(e.operand, x);
    case "===":
      return num(e.left, x) === num(e.right, x);
    case "<":
      return num(e.left, x) < num(e.right, x);
    case "&&":
      return evaluate(e.left, x) && evaluate(e.right, x);
    case "||":
      return evaluate(e.left, x) || evaluate(e.right, x);
    case "x":
    case "literal":
    case "+":
    case "%":
      throw new Error("not a boolean: the expression doesn't typecheck");
  }
}

const bySize = new Map<number, readonly Expr[]>();

/** Every expression of exactly `n` pieces, well typed or not, in the repo's order. */
export function ofSize(n: number): readonly Expr[] {
  const known = bySize.get(n);
  if (known !== undefined) return known;
  const found: Expr[] = [];
  if (n === 1) {
    found.push({ kind: "x" }, ...[0, 1, 2, 3].map((value): Expr => ({ kind: "literal", value })));
  } else if (n > 1) {
    for (const operand of ofSize(n - 1)) found.push({ kind: "not", operand });
    for (const kind of operators) {
      for (let k = 1; k <= n - 2; k++) {
        for (const left of ofSize(k)) {
          for (const right of ofSize(n - 1 - k)) found.push({ kind, left, right });
        }
      }
    }
  }
  bySize.set(n, found);
  return found;
}

/** Every expression of up to `n` pieces. */
export function upToSize(n: number): readonly Expr[] {
  const all: Expr[] = [];
  for (let k = 1; k <= n; k++) {
    for (const e of ofSize(k)) all.push(e);
  }
  return all;
}

/** The expression written as TypeScript. */
export function show(e: Expr): string {
  return showIn(e, 0);
}

const precedence: Record<Operator, number> = { "%": 7, "+": 6, "<": 5, "===": 4, "&&": 3, "||": 2 };

function showIn(e: Expr, outer: number): string {
  switch (e.kind) {
    case "x":
      return "x";
    case "literal":
      return String(e.value);
    case "not":
      return `!${showIn(e.operand, 10)}`;
    case "+":
    case "%":
    case "===":
    case "<":
    case "&&":
    case "||": {
      const p = precedence[e.kind];
      const text = `${showIn(e.left, p + 1)} ${e.kind} ${showIn(e.right, p + 1)}`;
      return outer > p ? `(${text})` : text;
    }
  }
}

// #region filters
/** The vibecoding filter: it gives the right answer on the inputs I tried. */
export function looksRight(p: Expr, tried: readonly number[]): boolean {
  return tried.every((n) => evaluate(p, n) === (n % 2 === 0));
}

/**
 * The specification, as properties: the three equations that define "even", with no list of
 * answers. f(0) is true, f(1) is false, and f(n + 2) is f(n) for every natural n (here, the
 * first 300).
 */
export function satisfiesProperties(p: Expr): boolean {
  if (!evaluate(p, 0) || evaluate(p, 1)) return false;
  for (let n = 0; n < 300; n++) {
    if (evaluate(p, n + 2) !== evaluate(p, n)) return false;
  }
  return true;
}
// #endregion

/** The smallest natural up to `bound` where a candidate says something false about evenness. */
export function counterexample(p: Expr, bound: number): number | undefined {
  for (let n = 0; n <= bound; n++) {
    if (evaluate(p, n) !== (n % 2 === 0)) return n;
  }
  return undefined;
}
