/// <reference types="node" />
// Chapter 31: to play in the terminal.
//
//   pnpm exec tsx ejemplos/cap31/main.ts        (the first level)
//   pnpm exec tsx ejemplos/cap31/main.ts 3      (the third one)

// #region main
import { levels } from "./levels.ts";
import { play } from "./shell.ts";
import { parseLevel } from "./sokoban.ts";

const chosen = levels[Number(process.argv[2] ?? "1") - 1];
const parsed = parseLevel(chosen ?? "");
if (parsed.kind === "invalid") {
  console.error(`That isn't a level: ${parsed.reason}`);
  process.exit(1);
}

// Raw mode: every key arrives as soon as it's pressed, without Enter and without echo.
const raw = process.stdin.isTTY;
if (raw) process.stdin.setRawMode(true);
try {
  const outcome = await play(parsed.state, process.stdin, process.stdout);
  console.log(`${outcome.kind} after ${outcome.moves} moves`);
} finally {
  // Leave the terminal the way it was found, even if something went wrong.
  if (raw) process.stdin.setRawMode(false);
  process.stdin.pause();
}
// #endregion
