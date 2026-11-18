// Appendix C quotes the book's compiler and lint configuration and explains it line by line.
// This test keeps the quotes honest: each quoted block is the file, character for character.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { extraerBloques } from "../../interactivo/src/bloques.ts";

function read(relative: string): string {
  return readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");
}

const blocks = extraerBloques(read("../../libro/apendice-c-typescript.md"));

function quoted(id: string): string {
  const found = blocks.filter((b) => b.info.split(/\s+/).includes(`id=${id}`));
  expect(found).toHaveLength(1);
  return found[0]?.contenido ?? "";
}

describe("appendix C quotes the configuration as it is", () => {
  it("tsconfig.json", () => {
    expect(quoted("tsconfig") + "\n").toBe(read("../../tsconfig.json"));
  });

  it("eslint.config.mjs", () => {
    expect(quoted("eslint") + "\n").toBe(read("../../eslint.config.mjs"));
  });
});

// The code the appendix shows being rejected is the code of a file in rechazados/, which
// check.sh compiles and lints on its own and requires to be rejected for the stated reason.
describe("the rejected code the appendix shows is the code check.sh rejects", () => {
  const files: Record<string, string> = {
    fallthrough: "01-fallthrough.ts",
    "return-olvidado": "02-return-olvidado.ts",
    "sin-consola": "03-sin-consola.ts",
    "json-campo": "04-json-campo.ts",
  };
  for (const [id, file] of Object.entries(files)) {
    it(`${id} is part of rechazados/${file}`, () => {
      expect(read(`./rechazados/${file}`)).toContain(quoted(id));
    });
  }
});
