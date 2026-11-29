/** Mietzinsdepot: höchstens 3 Monatsmieten (Art. 257e OR). */
export function checkDeposit(deposit: number, netRent: number): { ok: boolean; max: number } {
  const max = 3 * netRent;
  return { ok: deposit <= max, max };
}
