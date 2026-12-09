import { formatChfDash } from "@/domain/money";

/**
 * Mietzinsdepot: höchstens drei Monatszinse (Art. 257e Abs. 2 OR). Gerechnet mit der Bruttomiete
 * (Nettomiete + Nebenkosten), wie meist in der Praxis – so wird der Anspruch nie zu hoch angegeben.
 */
export function checkDeposit(deposit: number, monthlyRentGross: number): { ok: boolean; max: number } {
  const max = 3 * monthlyRentGross;
  return { ok: deposit <= max, max };
}

/** The deposit point of the letter to the landlord, with the amounts from the control (not from the AI). */
export function depositPoint(deposit: number, max: number): string {
  return `Der Vertrag verlangt ein Mietzinsdepot von ${formatChfDash(deposit)}. Nach Art. 257e Abs. 2 OR sind höchstens drei Monatszinse erlaubt, also ${formatChfDash(max)}. Bitte reduzieren Sie das Depot entsprechend und überweisen Sie mir einen bereits zu viel bezahlten Betrag von ${formatChfDash(deposit - max)} zurück.`;
}
