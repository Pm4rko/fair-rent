import data from "@/data/bfs-rents-2024.json";
import type { CantonCode } from "./cantons";

export type BfsValue = { avg: number; ci: number; uncertain: boolean };
type Klass = "1" | "2" | "3" | "4" | "5" | "6+";
const table = data.cantons as Record<CantonCode, Record<Klass, BfsValue | null>>;

/** BFS publishes whole rooms 1–5 and «6+». A half room sits between two classes; «5+» (5.5) between 5 and 6+. */
function classesFor(rooms: number): Klass[] {
  const klass = (n: number): Klass => (n >= 6 ? "6+" : (String(n) as Klass));
  const whole = Math.floor(rooms);
  return rooms === whole ? [klass(whole)] : [klass(whole), klass(whole + 1)];
}

/** Average net rent (BFS 2024) for this many rooms in a canton; null when BFS publishes no reliable value. */
export function averageRent(canton: CantonCode, rooms: number): BfsValue | null {
  const values = classesFor(rooms).map((k) => table[canton][k]);
  if (values.some((v) => v === null)) return null;
  const vs = values as BfsValue[];
  const mean = (f: (v: BfsValue) => number) => Math.round(vs.reduce((s, v) => s + f(v), 0) / vs.length);
  return { avg: mean((v) => v.avg), ci: mean((v) => v.ci), uncertain: vs.some((v) => v.uncertain) };
}

export const BFS_SOURCE = "BFS, Strukturerhebung 2024";
