import type { Comparison } from "@/domain/rent/compare";

// shortcut: estimated text widths (Schibsted ~0.56 em, Geist Mono 0.6 em) instead of measuring; enough to keep labels apart.
export const textW = (s: string, px: number, k = 0.56) => s.length * px * k;
export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

/** x scale of the chart: bins plus the rent itself, mapped onto 0…w. */
export function chartScale(c: Comparison, rent: number, w: number) {
  const lo = Math.min(c.bins[0].from, rent);
  const hi = Math.max(c.bins[c.bins.length - 1].to, rent);
  return { lo, hi, x: (v: number) => ((v - lo) / (hi - lo)) * w };
}

export const ZONES = [
  { label: "Üblich", tone: "ok" },
  { label: "Eher hoch", tone: "warn" },
  { label: "Deutlich höher", tone: "bad" },
] as const;

export type ZoneLayout = { label: (typeof ZONES)[number]["label"]; tone: (typeof ZONES)[number]["tone"]; x0: number; x1: number; tx: number | null };

const GAP = 8;

/**
 * Ampel zones (≤ +10 % üblich, ≤ +25 % eher hoch, darüber deutlich höher) and their label positions.
 * Labels are pushed right, then left, so they never overlap; a label that still collides or would sit
 * outside its zone is dropped (tx = null), narrowest zone first. The zone bar itself always stays.
 */
export function zoneLayout(c: Comparison, rent: number, w: number): ZoneLayout[] {
  const fs = w >= 520 ? 13 : 12;
  const { lo, hi, x } = chartScale(c, rent, w);
  const cuts = [lo, c.median * 1.1, c.median * 1.25, hi].map((v) => clamp(x(v), 0, w));
  const zones = ZONES.map((z, i) => ({ ...z, x0: cuts[i], x1: cuts[i + 1] })).filter((z) => z.x1 - z.x0 > 4);
  const shown = new Set(zones.map((z) => z.label));

  for (;;) {
    const ls = zones.filter((z) => shown.has(z.label));
    const tw = ls.map((z) => textW(z.label, fs));
    const tx: number[] = [];
    ls.forEach((z, i) => (tx[i] = clamp(Math.max(z.x0, i ? tx[i - 1] + tw[i - 1] + GAP : 0), 0, w - tw[i])));
    for (let i = ls.length - 2; i >= 0; i--) tx[i] = Math.min(tx[i], tx[i + 1] - tw[i] - GAP);
    const bad = ls.some((z, i) => tx[i] < 0 || tx[i] < z.x0 - 4 || tx[i] >= z.x1);
    if (!bad) return zones.map((z) => ({ ...z, tx: shown.has(z.label) ? tx[ls.indexOf(z)] : null }));
    const narrowest = ls.reduce((a, b) => (b.x1 - b.x0 < a.x1 - a.x0 ? b : a));
    shown.delete(narrowest.label);
  }
}

/** Only the zones whose label is shown, with its x position. */
export const zoneLabels = (c: Comparison, rent: number, w: number) =>
  zoneLayout(c, rent, w).flatMap((z) => (z.tx === null ? [] : [{ ...z, tx: z.tx }]));
