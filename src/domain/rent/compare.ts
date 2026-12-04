import { averageRent, SIZE_ELASTICITY, tenureFactor, typicalArea, type Tenure } from "./bfs";
import { CANTONS, type CantonCode } from "./cantons";

export type Rating = "ueblich" | "eher-hoch" | "deutlich-hoeher";

/** Thresholds of the traffic light, as a share above the average: up to +10 % usual, up to +25 % rather high, above that clearly higher. */
export const LIMITS = { ueblich: 0.1, eherHoch: 0.25 } as const;

/** A tiny tolerance keeps a rent of exactly +10 % / +25 % on the lower side despite floating point. */
export function rateRatio(ratio: number): Rating {
  const eps = 1e-9;
  return ratio <= LIMITS.ueblich + eps ? "ueblich" : ratio <= LIMITS.eherHoch + eps ? "eher-hoch" : "deutlich-hoeher";
}

/** Optional facts that make the reference more exact: living area, and how long the tenancy has run. */
export type Refine = { area?: number | null; tenure?: Tenure | null };

/** How the reference was built, step by step, so the result can show its working. */
export type Step =
  | { kind: "rooms"; value: number }
  | { kind: "area"; area: number; typical: number; factor: number; value: number }
  | { kind: "tenure"; tenure: Tenure; factor: number; value: number };

export type CantonComparison = {
  canton: CantonCode;
  avg: number | null;
  ci: number | null;
  uncertain: boolean;
  diffChf: number | null;
  diffPct: number | null;
  rating: Rating | null;
  steps: Step[];
};

/**
 * The rent to compare with in one canton (BFS 2024), using every fact given:
 *   rooms average × (area ÷ typical area for those rooms) ^ SIZE_ELASTICITY × tenancy factor.
 * The rooms set the level; a flat smaller or bigger than usual for its rooms moves it (less than in proportion, as
 * bigger flats cost less per m²); the tenancy scales it to what tenancies of the same length pay in the canton.
 * A refinement BFS has no value for is skipped, so the comparison never gets worse than by rooms alone.
 */
export function referenceRent(canton: CantonCode, rooms: number, refine: Refine = {}) {
  const base = averageRent(canton, rooms);
  if (!base) return null;
  let { avg, ci, uncertain } = base;
  const steps: Step[] = [{ kind: "rooms", value: base.avg }];
  const typical = refine.area ? typicalArea(canton, rooms) : null;
  if (typical && refine.area) {
    const factor = (refine.area / typical.area) ** SIZE_ELASTICITY;
    avg *= factor;
    ci *= factor;
    uncertain ||= typical.uncertain;
    steps.push({ kind: "area", area: refine.area, typical: Math.round(typical.area), factor, value: Math.round(avg) });
  }
  const t = refine.tenure ? tenureFactor(canton, refine.tenure) : null;
  if (t && refine.tenure) {
    avg *= t.factor;
    ci *= t.factor;
    uncertain ||= t.uncertain;
    steps.push({ kind: "tenure", tenure: refine.tenure, factor: t.factor, value: Math.round(avg) });
  }
  return { avg: Math.round(avg), ci: Math.round(ci), uncertain, steps };
}

/** Your net rent against the reference for the same flat in one canton. */
export function compareToCanton(netRent: number, rooms: number, canton: CantonCode, refine: Refine = {}): CantonComparison {
  const ref = referenceRent(canton, rooms, refine);
  if (!ref) return { canton, avg: null, ci: null, uncertain: false, diffChf: null, diffPct: null, rating: null, steps: [] };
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
    steps: ref.steps,
  };
}

export const compareAllCantons = (netRent: number, rooms: number, refine: Refine = {}): CantonComparison[] =>
  CANTONS.map((c) => compareToCanton(netRent, rooms, c.code, refine));

export function ratingLabel(r: Rating): string {
  return { ueblich: "Üblich", "eher-hoch": "Eher hoch", "deutlich-hoeher": "Deutlich höher" }[r];
}
