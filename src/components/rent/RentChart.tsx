"use client";
import { m } from "motion/react";
import { spring } from "@/components/motion/springs";
import { useLayoutEffect, useRef, useState } from "react";
import { formatChf } from "@/domain/money";
import type { Comparison } from "@/domain/rent/compare";
import { chartScale, clamp, textW, zoneLayout } from "./chart-layout";

const plain = (v: number) => formatChf(v).slice(4); // "1'500"
// Paper-coloured outline so a label stays readable where a marker line runs through it.
const halo = "stroke-paper stroke-[4px] [paint-order:stroke] [stroke-linejoin:round]";

const fill = { ok: "fill-ok", warn: "fill-warn", bad: "fill-bad" };

/**
 * Histogram of comparable rents. The viewBox always equals the rendered width,
 * so text keeps its real pixel size on every screen and only the x scale stretches.
 */
export function RentChart({ c, rent }: { c: Comparison; rent: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const own = c.bins.findIndex((b) => rent >= b.from && rent < b.to);

  return (
    <div ref={ref} className="relative w-full">
      {w > 0 && <Svg c={c} rent={rent} w={w} own={own} />}
      {/* sr-only on the table itself fails: a table never shrinks to 1 px and widens the page. */}
      <div className="sr-only">
        <table>
          <caption>
            Verteilung der Nettomieten von {c.count} ähnlichen Wohnungen. Mitte {formatChf(c.median)}, deine Miete{" "}
            {formatChf(rent)}.
          </caption>
          <thead>
            <tr>
              <th scope="col">Nettomiete</th>
              <th scope="col">Anzahl Wohnungen</th>
            </tr>
          </thead>
          <tbody>
            {c.bins.map((b, i) => (
              <tr key={b.from}>
                <td>
                  {formatChf(b.from)} bis unter {formatChf(b.to)}
                  {i === own && " (deine Miete)"}
                </td>
                <td>{b.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Svg({ c, rent, w, own }: { c: Comparison; rent: number; w: number; own: number }) {
  const wide = w >= 520;
  const bins = c.bins;
  const { x } = chartScale(c, rent, w);
  const max = Math.max(...bins.map((b) => b.count));
  const binPx = x(bins[0].to) - x(bins[0].from);
  const gap = clamp(binPx * 0.18, 2, 8);

  // Top labels: «Mitte» beside its line, preferably on the side away from the rent marker.
  // If label and «Deine Miete» would touch (or the rent line would cross the label), the pill moves
  // to a second row below the label, so its line starts underneath the label.
  const mx = x(c.median);
  const rx = x(rent);
  const mitte = `Mitte ${formatChf(c.median)}`;
  const half = "Die Hälfte zahlt weniger";
  const labelW = Math.max(textW(mitte, 13, 0.58), textW(half, 12));
  const pill = `Deine Miete ${formatChf(rent)}`;
  const pillW = textW(pill, 13, 0.58) + 20;
  const rentRight = rx >= mx;
  const fitsLeft = mx - 8 - labelW >= 0;
  const fitsRight = mx + 8 + labelW <= w;
  const labelLeft = rentRight ? fitsLeft || !fitsRight : !fitsRight && fitsLeft;
  const lx = clamp(labelLeft ? mx - 8 - labelW : mx + 8, 0, w - labelW);
  const px = clamp(rentRight ? rx - 10 : rx - pillW + 10, 0, w - pillW);
  const stacked = (lx < px + pillW + 12 && px < lx + labelW + 12) || (rx > lx - 6 && rx < lx + labelW + 6);
  const pillH = 26;
  const titleY = 14;
  const pillY = stacked ? 46 : 2;
  const top = stacked ? pillY + pillH + 10 : 44; // tallest bar starts below every label
  const barsH = wide ? 210 : 150;
  const base = top + barsH;

  // Axis ticks at bin edges, every 1/2/4/8… bins so labels keep their distance.
  const tick = (v: number) => (wide ? formatChf(v) : plain(v));
  const tickW = textW(tick(bins[0].from), 12, 0.6);
  const step = [1, 2, 4, 8, 16, 32].find((s) => s * binPx >= tickW + 24) ?? 64;

  const zones = zoneLayout(c, rent, w);
  const zoneFs = wide ? 13 : 12;
  const zoneY = base + 34;
  const h = zoneY + 30;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-visible" aria-hidden>
      {bins.map((b, i) => {
        const bh = Math.max(2, (b.count / max) * barsH);
        return (
          // Bars grow from the baseline, left to right; under reduced motion they are simply there.
          <m.rect
            key={b.from}
            x={x(b.from) + gap / 2}
            y={base - bh}
            width={Math.max(1, x(b.to) - x(b.from) - gap)}
            height={bh}
            rx={3}
            className={i === own ? "fill-amber stroke-forest stroke-[1.5px]" : "fill-line-strong"}
            style={{ originY: 1, transformBox: "fill-box" }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ ...spring, delay: 0.1 + i * 0.02 }}
          />
        );
      })}
      <line x1={0} x2={w} y1={base + 0.5} y2={base + 0.5} className="stroke-line" />

      <line x1={mx} x2={mx} y1={titleY - 12} y2={base} className="stroke-green" strokeWidth={2} />
      <line x1={rx} x2={rx} y1={pillY + pillH} y2={base} className="stroke-forest" strokeWidth={2} />

      <g className={`fill-green ${halo}`} textAnchor={labelLeft ? "end" : "start"}>
        <text x={labelLeft ? lx + labelW : lx} y={titleY} className="text-[13px] font-semibold">
          {mitte}
        </text>
        <text x={labelLeft ? lx + labelW : lx} y={titleY + 18} className="text-[12px]">
          {half}
        </text>
      </g>

      <rect x={px} y={pillY} width={pillW} height={pillH} rx={8} className="fill-forest" />
      <text x={px + pillW / 2} y={pillY + 17.5} textAnchor="middle" className="fill-paper text-[13px] font-semibold">
        {pill}
      </text>

      {bins.map((b, i) =>
        i % step === 0 ? (
          <text key={b.from} x={clamp(x(b.from), 0, w - tickW)} y={base + 20} className="fill-muted t-num text-[12px]">
            {tick(b.from)}
          </text>
        ) : null,
      )}

      {zones.map((z, i) => (
        <g key={z.label}>
          <rect x={z.x0} y={zoneY} width={z.x1 - z.x0 - (i < zones.length - 1 ? 4 : 0)} height={6} rx={3} className={fill[z.tone]} />
          {z.tx !== null && (
            <text x={z.tx} y={zoneY + 26} fontSize={zoneFs} className={fill[z.tone]}>
              {z.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
