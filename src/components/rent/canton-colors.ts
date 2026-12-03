import { ratingLabel, type CantonComparison, type Rating } from "@/domain/rent/compare";
import { cantonName } from "@/domain/rent/cantons";
import { formatChf } from "@/domain/money";

/** Map fills: lighter tints of the status colours so white borders stay readable; no rating → hatched pattern. */
export function fillFor(rating: Rating | null, noDataId: string): string {
  if (rating === "ueblich") return "color-mix(in srgb, var(--green) 62%, white)";
  if (rating === "eher-hoch") return "var(--yellow-deep)";
  if (rating === "deutlich-hoeher") return "color-mix(in srgb, var(--bad) 78%, white)";
  return `url(#${noDataId})`;
}

export const signedPct = (p: number) => `${p >= 0 ? "+" : "−"}${Math.abs(Math.round(p))} %`;
export const signedChf = (n: number) => `${n >= 0 ? "+" : "−"} ${formatChf(Math.abs(Math.round(n)))}`;

/** What a screen reader hears for a canton, and the first line of the tooltip. */
export function cantonSummary(c: CantonComparison): string {
  const name = cantonName(c.canton);
  if (c.avg === null || c.diffPct === null || c.rating === null) return `${name}: zu wenig Daten`;
  return `${name}: Durchschnitt ${formatChf(c.avg)}, deine Miete ${signedPct(c.diffPct)}, ${ratingLabel(c.rating).toLowerCase()}`;
}
