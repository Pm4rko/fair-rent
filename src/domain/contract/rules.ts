/**
 * Mietzinsdepot: höchstens drei Monatszinse (Art. 257e Abs. 2 OR). Gerechnet mit der Bruttomiete
 * (Nettomiete + Nebenkosten), wie meist in der Praxis – so wird der Anspruch nie zu hoch angegeben.
 */
export function checkDeposit(deposit: number, monthlyRentGross: number): { ok: boolean; max: number } {
  const max = 3 * monthlyRentGross;
  return { ok: deposit <= max, max };
}
