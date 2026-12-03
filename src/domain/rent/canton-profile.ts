import data from "@/data/bfs-rents-2024.json";
import type { BfsValue } from "./bfs";
import { CANTONS, type CantonCode } from "./cantons";

export type Klass = (typeof data.classes)[number];
export const KLASSES = data.classes as Klass[];
const table = data.cantons as Record<CantonCode, Record<Klass, BfsValue | null>>;
const swiss = data.swiss as Record<Klass, BfsValue>;

export type ClassRow = {
  klass: Klass;
  canton: BfsValue | null;
  swiss: number;
  /** Difference to the Swiss average in whole percent; null without a canton value. */
  diffPct: number | null;
  /** 1 = most expensive of the cantons that have a value for this class. */
  rank: number | null;
  ranked: number;
};

/** One canton against Switzerland, per room class (BFS 2024, net rent per month). */
export function cantonProfile(code: CantonCode): ClassRow[] {
  return KLASSES.map((klass) => {
    const own = table[code][klass];
    const values = CANTONS.map((c) => table[c.code][klass]?.avg).filter((v): v is number => v !== undefined);
    return {
      klass,
      canton: own,
      swiss: swiss[klass].avg,
      diffPct: own ? Math.round(((own.avg - swiss[klass].avg) / swiss[klass].avg) * 100) : null,
      rank: own ? values.filter((v) => v > own.avg).length + 1 : null,
      ranked: values.length,
    };
  });
}

export const roomsLabel = (k: Klass) => (k === "6+" ? "6 und mehr Zimmer" : k === "1" ? "1 Zimmer" : `${k} Zimmer`);
