import { averageRent } from "./bfs";
import { CANTONS, type CantonCode } from "./cantons";

export type Rating = "ueblich" | "eher-hoch" | "deutlich-hoeher";

/** Thresholds of the traffic light, as a share above the average: up to +10 % usual, up to +25 % rather high, above that clearly higher. */
export const LIMITS = { ueblich: 0.1, eherHoch: 0.25 } as const;

/** A tiny tolerance keeps a rent of exactly +10 % / +25 % on the lower side despite floating point. */
export function rateRatio(ratio: number): Rating {
  const eps = 1e-9;
  return ratio <= LIMITS.ueblich + eps ? "ueblich" : ratio <= LIMITS.eherHoch + eps ? "eher-hoch" : "deutlich-hoeher";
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
    // Rated on the whole percentage the screen shows, so «+10 %» always reads «Üblich».
    rating: rateRatio(Math.round(ratio * 100) / 100),
  };
}

export const compareAllCantons = (netRent: number, rooms: number): CantonComparison[] =>
  CANTONS.map((c) => compareToCanton(netRent, rooms, c.code));

export function ratingLabel(r: Rating): string {
  return { ueblich: "Üblich", "eher-hoch": "Eher hoch", "deutlich-hoeher": "Deutlich höher" }[r];
}
