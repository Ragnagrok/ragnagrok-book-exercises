// espera: TS2584
// The core writes to the console to "see what it decided".
export function step(code: string, event: string): string {
  console.log(`step ${code} ${event}`);
  return code;
}
