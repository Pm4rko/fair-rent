"use client";

import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import map from "@/data/cantons-map.json";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ratingLabel, type CantonComparison } from "@/domain/rent/compare";
import { cantonName, type CantonCode } from "@/domain/rent/cantons";
import { formatChf } from "@/domain/money";
import { cantonSummary, fillFor, signedChf, signedPct } from "./canton-colors";

export type Community = Partial<Record<CantonCode, { median: number; n: number }>>;
type Props = {
  comparisons: CantonComparison[];
  selected: CantonCode | null;
  onSelect: (c: CantonCode) => void;
  community?: Community;
};

const badgeTone = { ueblich: "ok", "eher-hoch": "warn", "deutlich-hoeher": "bad" } as const;

/**
 * Switzerland by canton, coloured by how your rent compares with the BFS average there.
 * Mouse: tooltip at the pointer. Touch and keyboard: the card under the map. Click, tap or Enter picks your canton.
 */
export function CantonMap({ comparisons, selected, onSelect, community }: Props) {
  const noData = `nodata-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const byCode = useMemo(() => new Map(comparisons.map((c) => [c.canton, c])), [comparisons]);
  const [hover, setHover] = useState<{ code: CantonCode; x: number; y: number } | null>(null);
  const [focused, setFocused] = useState<CantonCode | null>(null);
  const [touched, setTouched] = useState<CantonCode | null>(null);
  const active = hover?.code ?? focused ?? touched ?? selected;
  const shape = (code: CantonCode) => map.cantons.find((c) => c.code === code)!;

  const onPointerMove = (code: CantonCode) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHover({ code, x: e.clientX, y: e.clientY });
  };
  const onPointerDown = (code: CantonCode) => (e: PointerEvent) => {
    if (e.pointerType !== "mouse") setTouched(code);
  };
  const onKey = (code: CantonCode) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(code);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <svg
          viewBox={map.viewBox}
          role="group"
          aria-label="Karte der Kantone – wähle deinen Kanton"
          className="block h-auto w-full touch-manipulation select-none"
        >
          <defs>
            <pattern id={noData} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="7" height="7" fill="var(--surface)" />
              <line x1="0" y1="0" x2="0" y2="7" stroke="var(--line-strong)" strokeWidth="2.5" />
            </pattern>
          </defs>
          {map.cantons.map(({ code, d }) => {
            const c = byCode.get(code as CantonCode)!;
            return (
              <path
                key={code}
                d={d}
                fill={fillFor(c.rating, noData)}
                stroke="#ffffff"
                strokeWidth={1.4}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                role="button"
                tabIndex={0}
                aria-label={cantonSummary(c)}
                aria-pressed={selected === code}
                onPointerMove={onPointerMove(code as CantonCode)}
                onPointerLeave={() => setHover(null)}
                onPointerDown={onPointerDown(code as CantonCode)}
                onClick={() => onSelect(code as CantonCode)}
                onKeyDown={onKey(code as CantonCode)}
                onFocus={() => setFocused(code as CantonCode)}
                onBlur={() => setFocused(null)}
                className="cursor-pointer outline-none transition-opacity duration-150 hover:opacity-85"
              />
            );
          })}
          {/* Outlines on top: the selected canton in forest, the keyboard-focused one in green. */}
          {selected && (
            <path d={shape(selected).d} fill="none" stroke="var(--forest)" strokeWidth={3} vectorEffect="non-scaling-stroke" pointerEvents="none" />
          )}
          {focused && focused !== selected && (
            <path d={shape(focused).d} fill="none" stroke="var(--green-ink)" strokeWidth={3} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" pointerEvents="none" />
          )}
          <g aria-hidden pointerEvents="none" className="hidden fill-ink text-[15px] font-semibold lg:inline [paint-order:stroke] [stroke-linejoin:round]" stroke="#ffffff" strokeWidth={3}>
            {map.cantons.map(({ code, label }) => (
              <text key={code} x={label[0]} y={label[1]} textAnchor="middle" dominantBaseline="central">
                {code}
              </text>
            ))}
          </g>
        </svg>
        {hover && <Tooltip c={byCode.get(hover.code)!} x={hover.x} y={hover.y} community={community?.[hover.code]} />}
      </div>

      <InfoCard c={active ? byCode.get(active)! : null} selected={selected} onSelect={onSelect} community={active ? community?.[active] : undefined} />
      <Legend noDataId={noData} />
    </div>
  );
}

function Details({ c, community }: { c: CantonComparison; community?: { median: number; n: number } }) {
  if (c.avg === null || c.diffPct === null || c.diffChf === null || c.rating === null)
    return <p className="t-body-s text-ink-2">Für diese Zimmerzahl veröffentlicht das BFS hier keinen verlässlichen Wert.</p>;
  return (
    <div className="flex flex-col gap-1.5">
      <p className="t-body-s text-ink-2">
        Durchschnitt <span className="font-semibold text-ink">{formatChf(c.avg)}</span>
        {c.ci ? <span className="text-muted"> (± {c.ci})</span> : null}
      </p>
      <p className="t-body-s text-ink-2">
        Deine Miete <span className="font-semibold text-ink">{signedPct(c.diffPct)}</span> ({signedChf(c.diffChf)} pro Monat)
      </p>
      {c.uncertain && <p className="t-caption text-muted">Wenige Beobachtungen – mit Vorsicht lesen.</p>}
      {community && (
        <p className="t-caption text-muted">
          FairRent-Community: Median {formatChf(community.median)} · {community.n} Mieten
        </p>
      )}
      <div className="mt-1">
        <Badge tone={badgeTone[c.rating]}>{ratingLabel(c.rating)}</Badge>
      </div>
    </div>
  );
}

function Tooltip({ c, x, y, community }: { c: CantonComparison; x: number; y: number; community?: { median: number; n: number } }) {
  // Next to the pointer, flipped near the right and bottom edges so it never leaves the viewport.
  const w = 260;
  const left = typeof window !== "undefined" && x + 16 + w > window.innerWidth ? x - w - 16 : x + 16;
  const top = typeof window !== "undefined" && y + 170 > window.innerHeight ? y - 170 : y + 16;
  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-40 flex flex-col gap-2 rounded-[14px] border border-line bg-paper p-4 shadow-float"
      style={{ left, top, width: w }}
    >
      <p className="text-base/6 font-semibold text-ink">{cantonName(c.canton)}</p>
      <Details c={c} community={community} />
    </div>
  );
}

function InfoCard({
  c,
  selected,
  onSelect,
  community,
}: {
  c: CantonComparison | null;
  selected: CantonCode | null;
  onSelect: (c: CantonCode) => void;
  community?: { median: number; n: number };
}) {
  return (
    <div aria-live="polite" className="min-h-[124px] rounded-[16px] border border-line bg-surface/60 p-4 lg:hidden">
      {c ? (
        <div className="flex flex-col gap-2">
          <p className="text-base/6 font-semibold text-ink">{cantonName(c.canton)}</p>
          <Details c={c} community={community} />
          {selected !== c.canton && (
            <Button variant="secondary" size="m" onClick={() => onSelect(c.canton)} className="mt-2 self-start">
              Das ist mein Kanton
            </Button>
          )}
        </div>
      ) : (
        <p className="t-body-s text-ink-2">Tippe auf einen Kanton, um den Durchschnitt dort zu sehen. Tippe auf deinen Kanton, um ihn zu wählen.</p>
      )}
    </div>
  );
}

function Legend({ noDataId }: { noDataId: string }) {
  const items = [
    { label: "Üblich", fill: fillFor("ueblich", noDataId) },
    { label: "Eher hoch", fill: fillFor("eher-hoch", noDataId) },
    { label: "Deutlich höher", fill: fillFor("deutlich-hoeher", noDataId) },
    { label: "Zu wenig Daten", fill: fillFor(null, noDataId) },
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {items.map((i) => (
        <li key={i.label} className="t-body-s inline-flex items-center gap-2 text-ink-2">
          <svg width="16" height="16" aria-hidden>
            <rect width="16" height="16" rx="4" fill={i.fill} stroke="var(--line-strong)" />
          </svg>
          {i.label}
        </li>
      ))}
    </ul>
  );
}
