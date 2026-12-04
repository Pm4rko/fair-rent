import rooms from "@/data/bfs-rents-2024.json";
import perM2 from "@/data/bfs-rent-m2-2024.json";
import tenures from "@/data/bfs-rent-tenure-2024.json";
import type { IsoDate } from "@/domain/date";
import type { CantonCode } from "./cantons";

export type BfsValue = { avg: number; ci: number; uncertain: boolean };
type Klass = "1" | "2" | "3" | "4" | "5" | "6+";
type Table<K extends string> = Record<CantonCode, Record<K, BfsValue | null>>;

/** How long the household has lived in the flat (BFS «Bezugsdauer»): first letting of a new build, a new tenancy under 2 years, then whole years. */
export type Tenure = "neubau" | "neu" | "2-5" | "6-10" | "11-20" | "21+";

/** BFS publishes whole rooms 1–5 and «6+». A half room sits between two classes; «5+» (5.5) between 5 and 6+. */
function classesFor(rooms: number): Klass[] {
  const klass = (n: number): Klass => (n >= 6 ? "6+" : (String(n) as Klass));
  const whole = Math.floor(rooms);
  return rooms === whole ? [klass(whole)] : [klass(whole), klass(whole + 1)];
}

/** The value for this many rooms; a half room is the mean of its two classes. `digits` keeps decimals (francs per m²). */
function byRooms(table: Table<Klass>, canton: CantonCode, n: number, digits = 0): BfsValue | null {
  const values = classesFor(n).map((k) => table[canton][k]);
  if (values.some((v) => v === null)) return null;
  const vs = values as BfsValue[];
  const scale = 10 ** digits;
  const mean = (f: (v: BfsValue) => number) => Math.round((vs.reduce((s, v) => s + f(v), 0) / vs.length) * scale) / scale;
  return { avg: mean((v) => v.avg), ci: mean((v) => v.ci), uncertain: vs.some((v) => v.uncertain) };
}

/** Average net rent (BFS 2024) for this many rooms in a canton; null when BFS publishes no reliable value. */
export const averageRent = (canton: CantonCode, n: number) => byRooms(rooms.cantons as Table<Klass>, canton, n);

/** Average net rent per m² (BFS 2024, francs with one decimal) for this many rooms in a canton. */
export const averageRentPerM2 = (canton: CantonCode, n: number) => byRooms(perM2.cantons as Table<Klass>, canton, n, 1);

/** Typical living area for this many rooms in a canton: average rent ÷ average rent per m² (BFS 2024). */
export function typicalArea(canton: CantonCode, n: number): { area: number; uncertain: boolean } | null {
  const rent = averageRent(canton, n);
  const m2 = averageRentPerM2(canton, n);
  return rent && m2 ? { area: rent.avg / m2.avg, uncertain: rent.uncertain || m2.uncertain } : null;
}

/**
 * How rent grows with living area at the same number of rooms: +1 % area ≈ +0.6 % rent. Swiss hedonic rent models
 * that control for rooms find 0.54–0.63 (Djurdjevic, Eugster & Haase 2010, Swiss rental market: 0.603; Univ. St. Gallen
 * 2015, canton of Zürich: 0.54–0.63). Below 1 because bigger flats cost less per m²; below the slope across room
 * classes (≈ 0.76 in BFS 2024) because that slope also contains the extra rooms, which the rooms average already covers.
 */
export const SIZE_ELASTICITY = 0.6;

/**
 * How much a tenancy of this length pays against all tenancies in the canton, e.g. 1.05 = 5 % more.
 * BFS publishes tenancy by canton but not by rooms, so the factor is applied to the rooms (or m²) average.
 */
export function tenureFactor(canton: CantonCode, t: Tenure): { factor: number; uncertain: boolean } | null {
  const row = (tenures.cantons as Table<Tenure | "total">)[canton];
  const v = row[t];
  const total = row.total;
  if (!v || !total) return null;
  return { factor: v.avg / total.avg, uncertain: v.uncertain || total.uncertain };
}

/** Whole years from move-in to today, as BFS counts them; a new build counts as such only in its first two years. */
export function tenureOf(handover: IsoDate | null, today: IsoDate, newBuild = false): Tenure | null {
  if (!handover) return newBuild ? "neubau" : null;
  const [y1, m1, d1] = handover.split("-").map(Number);
  const [y2, m2, d2] = today.split("-").map(Number);
  const years = Math.max(0, y2 - y1 - (m2 < m1 || (m2 === m1 && d2 < d1) ? 1 : 0));
  if (years < 2) return newBuild ? "neubau" : "neu";
  return years <= 5 ? "2-5" : years <= 10 ? "6-10" : years <= 20 ? "11-20" : "21+";
}

export function tenureLabel(t: Tenure): string {
  return {
    neubau: "Erstbezug Neubau",
    neu: "neuer Mietvertrag",
    "2-5": "2 bis 5 Jahre in der Wohnung",
    "6-10": "6 bis 10 Jahre in der Wohnung",
    "11-20": "11 bis 20 Jahre in der Wohnung",
    "21+": "über 20 Jahre in der Wohnung",
  }[t];
}

export const BFS_SOURCE = "BFS, Strukturerhebung 2024";
