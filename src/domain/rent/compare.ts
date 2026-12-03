import { averageRent } from "./bfs";
import { CANTONS, type CantonCode } from "./cantons";

export type Rating = "ueblich" | "eher-hoch" | "deutlich-hoeher";

/** Thresholds of the traffic light: up to +10 % usual, up to +25 % rather high, above that clearly higher.
 *  A tiny tolerance keeps a rent of exactly +10 % / +25 % on the lower side despite floating point. */
export function rateRatio(ratio: number): Rating {
  const eps = 1e-9;
  return ratio <= 0.1 + eps ? "ueblich" : ratio <= 0.25 + eps ? "eher-hoch" : "deutlich-hoeher";
}

export type CantonComparison = {
  canton: CantonCode;
  avg: number | null;
  ci: number | null;
  uncertain: boolean;
  diffChf: number | null;
  diffPct: number | null;
  rating: Rating | null;
};

/** Your net rent against the BFS 2024 average for the same number of rooms in one canton. */
export function compareToCanton(netRent: number, rooms: number, canton: CantonCode): CantonComparison {
  const ref = averageRent(canton, rooms);
  if (!ref) return { canton, avg: null, ci: null, uncertain: false, diffChf: null, diffPct: null, rating: null };
  const ratio = (netRent - ref.avg) / ref.avg;
  return {
    canton,
    avg: ref.avg,
    ci: ref.ci,
    uncertain: ref.uncertain,
    diffChf: netRent - ref.avg,
    diffPct: Math.round(ratio * 1000) / 10,
    rating: rateRatio(ratio),
  };
}

export const compareAllCantons = (netRent: number, rooms: number): CantonComparison[] =>
  CANTONS.map((c) => compareToCanton(netRent, rooms, c.code));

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
  const rating = rateRatio(ratio);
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
