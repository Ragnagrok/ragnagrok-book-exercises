// Section 3.4: `tsx` erases the types and runs; it doesn't check them. The program is the
// chapter's `ts rechazado id=corre-igual` block: tsc must reject it with TS2322, and tsx must run
// it anyway and print what the chapter shows in `text salida=corre-igual`.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { codeInBook, outputInBook } from "../libro.ts";

const chapter = "03-el-taller.md";
// Each test launches a program apart. Alone they take about a second, but when every test runs
// at once (./check.sh) tsc can take twenty, past vitest's five.
const programApart = 60_000;
const bin = (name: string) => fileURLToPath(new URL(`../../node_modules/.bin/${name}`, import.meta.url));

function written(): string {
  const dir = mkdtempSync(join(tmpdir(), "cap03-"));
  const file = join(dir, "total.ts");
  writeFileSync(file, `${codeInBook(chapter, "corre-igual")}\nexport {};\n`);
  return file;
}

test("tsc rejects the program", () => {
  const r = spawnSync(bin("tsc"), ["--noEmit", "--strict", "--target", "es2022", "--module", "nodenext", written()], { encoding: "utf8" });
  expect(r.status).not.toBe(0);
  expect(r.stdout).toContain("TS2322");
}, programApart);

test("tsx runs it anyway", () => {
  const r = spawnSync(bin("tsx"), [written()], { encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  expect(r.status).toBe(0);
  expect(r.stdout.trimEnd()).toBe(outputInBook(chapter, "corre-igual"));
}, programApart);
