"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type MouseEvent } from "react";
import map from "@/data/cantons-map.json";
import data from "@/data/bfs-rents-2024.json";
import { BFS_SOURCE } from "@/domain/rent/bfs";
import { KLASSES, roomsLabel, type Klass } from "@/domain/rent/canton-profile";
import { CANTONS, cantonName, type CantonCode } from "@/domain/rent/cantons";
import { formatChf } from "@/domain/money";
import { cn } from "@/components/ui/cn";
import { asset } from "@/lib/preview";

const table = data.cantons as Record<CantonCode, Record<Klass, { avg: number } | null>>;
const avg = (c: CantonCode, k: Klass) => table[c][k]?.avg ?? null;
// Sequential, one hue: from a pale tint of the brand green (cheapest) to the full brand green (most expensive).
const STEPS = [14, 34, 56, 78, 100].map((p) => `color-mix(in oklab, var(--green) ${p}%, white)`);
const href = (c: CantonCode) => `/mieten/${c.toLowerCase()}`;

/**
 * What flats cost, canton by canton (BFS 2024). Pick the number of rooms; every canton is a link to its own page.
 * Phones get a list box as well: small cantons are hard to hit with a finger.
 */
export function RentExplorer() {
  const id = useId();
  const router = useRouter();
  const [klass, setKlass] = useState<Klass>("3");
  const [hover, setHover] = useState<CantonCode | null>(null);

  const values = CANTONS.map((c) => avg(c.code, klass)).filter((v): v is number => v !== null);
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const step = (v: number) => STEPS[Math.min(4, Math.floor(((v - min) / (max - min || 1)) * 5))];
  // SVG links navigate with a full page load by default; the router keeps it a client transition.
  const go = (c: CantonCode) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    router.push(href(c), { transitionTypes: ["nav-forward"] });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div role="group" aria-label="Zimmerzahl" className="inline-flex rounded-full bg-surface p-1">
          {KLASSES.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === klass}
              onClick={() => setKlass(k)}
              className={cn(
                "tap h-10 min-w-11 whitespace-nowrap rounded-full px-2 text-[15px]/5 font-semibold transition-colors duration-150 sm:px-3",
                k === klass ? "bg-ink text-paper" : "text-ink-2 hover:text-ink",
              )}
            >
              {k} Zi.
            </button>
          ))}
        </div>
        <p className="flex items-center gap-3 t-caption text-ink-2 t-num">
          {formatChf(min)}
          <span className="flex" aria-hidden>
            {STEPS.map((s) => (
              <span key={s} className="h-2.5 w-7 first:rounded-l-full last:rounded-r-full" style={{ background: s }} />
            ))}
          </span>
          {formatChf(max)}
        </p>
      </div>

      <div className="relative">
        <svg viewBox={map.viewBox} className="block h-auto w-full select-none" aria-label={`Karte: Nettomiete für ${roomsLabel(klass)} je Kanton`}>
          {map.cantons.map((c) => {
            const code = c.code as CantonCode;
            const v = avg(code, klass);
            return (
              <a
                key={code}
                href={asset(href(code))}
                onClick={go(code)}
                onPointerEnter={() => setHover(code)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(code)}
                onBlur={() => setHover(null)}
                aria-label={`${cantonName(code)}: ${v === null ? "keine Angabe" : formatChf(v)}`}
                className="outline-none"
              >
                <path
                  d={c.d}
                  style={{ fill: v === null ? "var(--surface)" : step(v) }}
                  stroke="var(--paper)"
                  strokeWidth={1.2}
                  strokeLinejoin="round"
                  className="cursor-pointer transition-[fill] duration-300"
                />
              </a>
            );
          })}
          {/* The canton under the pointer or the keyboard focus, drawn again on top so its outline is never covered. */}
          {hover && <path d={map.cantons.find((c) => c.code === hover)!.d} fill="none" stroke="var(--ink)" strokeWidth={3} pointerEvents="none" />}
        </svg>
        {/* One live label instead of 26 tooltips: name and price of the canton you point at. */}
        <p
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 left-0 rounded-[12px] bg-ink px-3.5 py-2 text-paper transition-opacity duration-150",
            hover ? "opacity-100" : "opacity-0",
          )}
        >
          <span className="block text-[15px]/5 font-bold">{hover ? cantonName(hover) : " "}</span>
          <span className="t-num text-[15px]/5">{hover ? (avg(hover, klass) === null ? "keine Angabe" : `${formatChf(avg(hover, klass)!)} · Details ansehen`) : " "}</span>
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="lg:hidden">
          <label htmlFor={`${id}-canton`} className="t-body-s text-ink-2">
            Kanton öffnen
          </label>
          <select
            id={`${id}-canton`}
            defaultValue=""
            onChange={(e) => e.target.value && router.push(href(e.target.value as CantonCode), { transitionTypes: ["nav-forward"] })}
            className="mt-1 block h-11 rounded-input border border-edge bg-paper pr-8 pl-3 text-base font-semibold text-ink"
          >
            <option value="" disabled>
              Bitte wählen
            </option>
            {CANTONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <p className="t-caption text-muted">Tippe auf einen Kanton für alle Zahlen. Quelle: {BFS_SOURCE} · © swisstopo.</p>
      </div>
    </div>
  );
}
