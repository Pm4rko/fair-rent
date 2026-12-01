export type Rating = "ueblich" | "eher-hoch" | "deutlich-hoeher";

export type Comparison = {
  count: number;
  median: number;
  diffChf: number;
  diffPct: number;
  rating: Rating;
  cheaperShare: number;
  cheaperOutOf10: number;
  bins: { from: number; to: number; count: number }[];
};

const MIN_COMPARABLES = 20;

export function compareRent(
  rent: number,
  comparables: number[],
  binWidth = 75,
): Comparison | { insufficient: true; count: number } {
  const count = comparables.length;
  if (count < MIN_COMPARABLES) return { insufficient: true, count };

  const sorted = [...comparables].sort((a, b) => a - b);
  const mid = count >> 1;
  const median = count % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const ratio = (rent - median) / median;
  const diffPct = Math.round(ratio * 1000) / 10; // display only; the rating uses the raw ratio
  const rating: Rating = ratio <= 0.1 ? "ueblich" : ratio <= 0.25 ? "eher-hoch" : "deutlich-hoeher";
  const cheaperShare = sorted.filter((v) => v < rent).length / count;

  const start = Math.floor(sorted[0] / binWidth) * binWidth;
  const bins = Array.from(
    { length: Math.floor((sorted[count - 1] - start) / binWidth) + 1 },
    (_, i) => ({ from: start + i * binWidth, to: start + (i + 1) * binWidth, count: 0 }),
  );
  for (const v of sorted) bins[Math.floor((v - start) / binWidth)].count++;

  return {
    count,
    median,
    diffChf: rent - median,
    diffPct,
    rating,
    cheaperShare,
    cheaperOutOf10: Math.round(cheaperShare * 10),
    bins,
  };
}

export function ratingLabel(r: Rating): string {
  return { ueblich: "Üblich", "eher-hoch": "Eher hoch", "deutlich-hoeher": "Deutlich höher" }[r];
}
