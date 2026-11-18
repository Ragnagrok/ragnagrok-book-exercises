// espera: eslint @typescript-eslint/no-unsafe-member-access
// Appendix C: the `no-unsafe-*` rules. JSON.parse gives `any`, and asking `any` for a field
// compiles. The linter sees that nobody checked the field is there.
export function nameOf(body: string): string {
  const data = JSON.parse(body);
  return String(data.name);
}
