import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = {
  "rune/arbitraries": fileURLToPath(new URL("./rune/src/arbitraries.ts", import.meta.url)),
  rune: fileURLToPath(new URL("./rune/src/index.ts", import.meta.url)),
};

// `pnpm test`: los tests de Rune y de los ejemplos del libro.
// Los jueces de los ejercicios corren aparte (vitest.ejercicios.config.ts), porque
// contra el esqueleto sin completar tienen que fallar.
export default defineConfig({
  resolve: { alias },
  test: { include: ["rune/**/*.test.ts", "ejemplos/**/*.test.ts", "interactivo/**/*.test.ts"], passWithNoTests: true },
});
