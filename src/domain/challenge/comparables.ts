/**
 * Comparable flats for a challenge (Art. 269a lit. a OR, Art. 11 VMWG). Not required to challenge, but the usual
 * proof that a rent is above the local level: case law asks for at least five flats in the same place or quarter,
 * comparable in location, size, fittings, condition and building period (BGE 123 III 317, 141 III 569, 147 III 431).
 */
export type Comparable = {
  address: string;
  plz: string;
  rooms: number;
  area: number | null;
  builtYear: number | null;
  netRent: number;
  /** The tenant's own judgement: fittings and condition are like theirs (the court decides in the end). */
  similar: boolean;
};

export type OwnFlat = { plz: string; rooms: number; netRent: number; area?: number | null; builtYear?: number | null };

export const NEEDED = 5;
export const MAX_COMPARABLES = 10;
// shortcut: fixed tolerances as a rule of thumb; courts judge each case, so the UI calls them «Faustregel».
const AREA_TOLERANCE = 0.15;
const YEAR_TOLERANCE = 10;

/** What speaks against using this flat; empty when it counts. */
export function comparableIssues(c: Comparable, own: OwnFlat): string[] {
  const issues: string[] = [];
  if (c.plz !== own.plz) issues.push("andere PLZ: Vergleichswohnungen müssen im selben Ort oder Quartier liegen");
  if (c.rooms !== own.rooms) issues.push("andere Zimmerzahl");
  if (c.area != null && own.area != null && Math.abs(c.area - own.area) / own.area > AREA_TOLERANCE) issues.push("Fläche weicht mehr als 15 % ab");
  if (c.builtYear != null && own.builtYear != null && Math.abs(c.builtYear - own.builtYear) > YEAR_TOLERANCE) issues.push("Baujahr weicht mehr als 10 Jahre ab");
  if (!c.similar) issues.push("Ausstattung und Zustand nicht ähnlich");
  return issues;
}

export type ComparableSummary = {
  usable: Comparable[];
  enough: boolean;
  /** Average net rent of the usable flats; null without any. */
  avg: number | null;
  max: number | null;
  /** How far the own rent lies above (+) or below (−) the average, in percent. */
  diffPct: number | null;
};

export function summariseComparables(list: Comparable[], own: OwnFlat): ComparableSummary {
  const usable = list.filter((c) => comparableIssues(c, own).length === 0);
  if (!usable.length) return { usable, enough: false, avg: null, max: null, diffPct: null };
  const avg = Math.round(usable.reduce((s, c) => s + c.netRent, 0) / usable.length);
  return {
    usable,
    enough: usable.length >= NEEDED,
    avg,
    max: Math.max(...usable.map((c) => c.netRent)),
    diffPct: Math.round(((own.netRent - avg) / avg) * 1000) / 10,
  };
}
