import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = {
  "rune/arbitraries": fileURLToPath(new URL("./rune/src/arbitraries.ts", import.meta.url)),
  rune: fileURLToPath(new URL("./rune/src/index.ts", import.meta.url)),
};

// `pnpm judge <exercise folder>`: runs the exercise's judge (judge.ts) against your
// skeleton.ts, with vitest's output.
//
// check.sh doesn't use this configuration: it judges the solution and the agent's version the
// same way the web does, with interactivo/scripts/juzgar-ejercicios.ts.
export default defineConfig({
  resolve: { alias },
  test: { include: ["ejercicios/**/judge.test.ts"] },
});
