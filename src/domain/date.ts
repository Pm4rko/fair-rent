export type IsoDate = string;

const MS = 86_400_000;
const toMs = (d: IsoDate) => Date.parse(`${d}T00:00:00Z`);

export function isIsoDate(s: string): boolean {
  const t = toMs(s);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}
export const addDays = (d: IsoDate, n: number): IsoDate => new Date(toMs(d) + n * MS).toISOString().slice(0, 10);
export const daysBetween = (a: IsoDate, b: IsoDate): number => Math.round((toMs(b) - toMs(a)) / MS);
export const isWeekend = (d: IsoDate): boolean => [0, 6].includes(new Date(toMs(d)).getUTCDay());
export const formatDateCh = (d: IsoDate): string => d.split("-").reverse().join(".");
