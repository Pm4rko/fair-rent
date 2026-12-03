"use client";

import { useId, useState } from "react";
import map from "@/data/cantons-map.json";
import data from "@/data/bfs-rents-2024.json";
import { BFS_SOURCE } from "@/domain/rent/bfs";
import { CANTONS, cantonName, type CantonCode } from "@/domain/rent/cantons";
import { formatChf } from "@/domain/money";
import { cn } from "@/components/ui/cn";

type Klass = (typeof data.classes)[number];
const table = data.cantons as Record<CantonCode, Record<Klass, { avg: number } | null>>;
const avg = (c: CantonCode, k: Klass) => table[c][k]?.avg ?? null;
// Sequential, one hue: green-soft (cheap) to forest (expensive), five steps.
const STEPS = [0, 25, 50, 75, 100].map((p) => `color-mix(in oklab, var(--forest) ${p}%, var(--green-soft))`);

/**
 * Average net rent by canton (map) and by number of rooms (bars), BFS 2024.
 * One state drives both: a bar picks the room count the map shows, the map or the list picks the canton the bars show.
 */
export function RentExplorer() {
  const id = useId();
  const [canton, setCanton] = useState<CantonCode>("ZH");
  const [klass, setKlass] = useState<Klass>("3");

  const values = CANTONS.map((c) => avg(c.code, klass)).filter((v): v is number => v !== null);
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const step = (v: number) => STEPS[Math.min(4, Math.floor(((v - min) / (max - min || 1)) * 5))];
  const bars = data.classes.map((k) => ({ k, v: avg(canton, k) }));
  const top = Math.max(...bars.map((b) => b.v ?? 0));
  const current = avg(canton, klass);
  const rooms = (k: Klass) => (k === "6+" ? "6 und mehr Zimmer" : k === "1" ? "1 Zimmer" : `${k} Zimmer`);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
      <figure className="flex flex-col gap-4">
        <figcaption className="flex flex-col gap-1">
          <span className="t-body-s text-ink-2">Durchschnitt für {rooms(klass)} pro Kanton</span>
          <span className="flex items-center gap-3 t-caption text-muted t-num">
            {formatChf(min)} <Swatches /> {formatChf(max)}
          </span>
        </figcaption>
        <svg viewBox={map.viewBox} className="block h-auto w-full select-none" role="img" aria-label={`Karte: Nettomiete für ${rooms(klass)} je Kanton, von ${formatChf(min)} bis ${formatChf(max)}`}>
          {map.cantons.map((c) => {
            const code = c.code as CantonCode;
            const v = avg(code, klass);
            return (
              <path
                key={code}
                d={c.d}
                onClick={() => setCanton(code)}
                className="cursor-pointer transition-[fill] duration-300 hover:opacity-85"
                style={{ fill: v === null ? "var(--surface)" : step(v) }}
                stroke="var(--paper)"
                strokeWidth={1.2}
                strokeLinejoin="round"
              >
                <title>{`${cantonName(code)}: ${v === null ? "keine Angabe" : formatChf(v)}`}</title>
              </path>
            );
          })}
          {/* The picked canton is drawn again on top, so its yellow outline is never covered by a neighbour. */}
          <path d={map.cantons.find((c) => c.code === canton)!.d} fill="none" stroke="var(--yellow-deep)" strokeWidth={4} pointerEvents="none" />
        </svg>
      </figure>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
          <div>
            <label htmlFor={`${id}-canton`} className="t-body-s text-ink-2">
              Kanton
            </label>
            <select
              id={`${id}-canton`}
              value={canton}
              onChange={(e) => setCanton(e.target.value as CantonCode)}
              className="mt-1 block h-11 rounded-input border border-edge bg-paper pr-8 pl-3 text-base font-semibold text-ink"
            >
              {CANTONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <p className="text-right" aria-live="polite">
            <span className="t-number-l block whitespace-nowrap">{current === null ? "–" : formatChf(current)}</span>
            <span className="t-body-s text-ink-2">{rooms(klass)}, pro Monat</span>
          </p>
        </div>

        <div role="group" aria-label="Zimmerzahl wählen" className="grid h-48 grid-cols-6 items-end gap-2 border-b border-line-strong">
          {bars.map(({ k, v }) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === klass}
              aria-label={`${rooms(k)}: ${v === null ? "keine Angabe" : formatChf(v)}`}
              onClick={() => setKlass(k)}
              className="group flex h-full flex-col justify-end"
            >
              <span
                className={cn(
                  "block w-full rounded-t-[4px] transition-[height,background-color] duration-300 ease-ui",
                  k === klass ? "bg-forest" : "bg-green-soft group-hover:bg-[color-mix(in_oklab,var(--forest)_35%,var(--green-soft))]",
                )}
                style={{ height: v === null ? 2 : `${(v / top) * 100}%` }}
              />
            </button>
          ))}
        </div>
        <div className="-mt-3 grid grid-cols-6 gap-2 text-center t-caption text-muted" aria-hidden>
          {data.classes.map((k) => (
            <span key={k}>{k} Zi.</span>
          ))}
        </div>
        <p className="t-caption text-muted">Tippe auf einen Balken oder Kanton. Quelle: {BFS_SOURCE}.</p>
      </div>
    </div>
  );
}

function Swatches() {
  return (
    <span className="flex" aria-hidden>
      {STEPS.map((s) => (
        <span key={s} className="h-2.5 w-7 first:rounded-l-full last:rounded-r-full" style={{ background: s }} />
      ))}
    </span>
  );
}
