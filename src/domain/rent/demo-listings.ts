// Beispieldaten – keine echten Mietpreise.
// Deterministisch erzeugt (kein Math.random), damit Tests und Demo stabil bleiben.

export type Listing = { plz: string; rooms: number; netRent: number };

// Zürich (PLZ-Gruppe 80): Anzahl Inserate je 75-CHF-Klasse ab CHF 1'500 (Form des Figma-Histogramms), Summe 146.
const ZUERICH_BINS = [4, 7, 12, 17, 22, 18, 11, 10, 8, 8, 7, 6, 5, 4, 3, 2, 2];
const ZUERICH_ROOMS = [3.5, 3, 3.5, 4]; // reihum verteilt

const zuerich: Listing[] = ZUERICH_BINS.flatMap((n, b) =>
  Array.from({ length: n }, (_, i) => 1500 + b * 75 + Math.round((75 * (i + 0.5)) / n / 10) * 10),
)
  .map((netRent, i) => ({ plz: "8001", rooms: ZUERICH_ROOMS[i % 4], netRent }));

// Bern (30), Basel (40), Lausanne (10): je 30 Inserate pro Zimmerzahl, gleichmässig um eine Basismiete gestreut.
const others: Listing[] = [
  ["3011", 1450],
  ["4051", 1500],
  ["1003", 1600],
].flatMap(([plz, base]) =>
  [2.5, 4.5].flatMap((rooms) =>
    Array.from({ length: 30 }, (_, i) => ({
      plz: plz as string,
      rooms,
      netRent: Math.round((Number(base) * (rooms === 4.5 ? 1.45 : 1) + (i - 15) * 25) / 10) * 10,
    })),
  ),
);

export const demoListings: Listing[] = [...zuerich, ...others];

export function findComparables(plz: string, rooms: number): number[] {
  const group = plz.slice(0, 2);
  return demoListings
    .filter((l) => l.plz.slice(0, 2) === group && Math.abs(l.rooms - rooms) <= 0.5)
    .map((l) => l.netRent);
}
