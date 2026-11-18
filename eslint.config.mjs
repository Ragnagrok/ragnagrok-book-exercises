// The "locked" TypeScript: rules that forbid the ways around the compiler.
// It's the "locked" configuration of github.com/Ragnagrok/a-filter-you-cant-turn-off, with two
// more doors closed (section 20.7): no @ts- comment passes, with or without a reason, and no
// comment can switch a rule off.
import tseslint from "typescript-eslint";

// The rules live apart because eslint.rechazados.config.mjs uses the same ones.
export const rules = {
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-non-null-assertion": "error",
  "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
  "@typescript-eslint/no-unsafe-assignment": "error",
  "@typescript-eslint/no-unsafe-return": "error",
  "@typescript-eslint/no-unsafe-member-access": "error",
  "@typescript-eslint/no-unsafe-call": "error",
  "@typescript-eslint/no-unsafe-argument": "error",
  "@typescript-eslint/switch-exhaustiveness-check": "error",
  "@typescript-eslint/ban-ts-comment": [
    "error",
    { "ts-check": true, "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true },
  ],
};

// The configuration is this file and nothing else: an `// eslint-disable…` comment in the code
// has no effect (ESLint only warns about it, and check.sh treats warnings as failures).
export const linterOptions = { noInlineConfig: true };

export default tseslint.config(
  // Code the book says gets rejected is checked separately, file by file (check.sh).
  { ignores: ["ejemplos/**/rechazados/**", "dist/**", "interactivo/generado/**"] },
  {
    files: ["rune/**/*.ts", "ejercicios/**/*.ts", "ejemplos/**/*.ts", "interactivo/**/*.ts"],
    extends: [tseslint.configs.base],
    languageOptions: { parserOptions: { projectService: true } },
    linterOptions,
    rules,
  },
);
