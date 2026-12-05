"use client";

import { animate, m, useMotionValue, useTransform } from "motion/react";
import { useEffect } from "react";
import { springSoft } from "@/components/motion/springs";
import { usePrefersReducedMotion } from "@/components/motion/useFinePointer";
import { cn } from "@/components/ui/cn";
import { formatChf } from "@/domain/money";
import { LIMITS, rateRatio, ratingLabel, type Rating } from "@/domain/rent/compare";

/** Where everything sits on the scale, in percent of its width. The scale always shows the average and your rent with room to spare. */
export function scaleLayout(rent: number, avg: number) {
  const lo = Math.min(avg * 0.75, rent * 0.94);
  const hi = Math.max(avg * 1.45, rent * 1.06);
  const at = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return {
    avg: at(avg),
    rent: at(rent),
    // zone edges: usual ends at +10 %, rather high at +25 %
    ok: at(avg * (1 + LIMITS.ueblich)),
    high: at(avg * (1 + LIMITS.eherHoch)),
  };
}

const zones: { rating: Rating; fill: string }[] = [
  { rating: "ueblich", fill: "bg-green" },
  { rating: "eher-hoch", fill: "bg-yellow" },
  { rating: "deutlich-hoeher", fill: "bg-bad" },
];

/**
 * The traffic light of the result: green up to +10 % above the canton's average, yellow up to +25 %, red above.
 * Your rent is a pin that travels from the average to its place, so the distance reads as the difference.
 */
type Props = { rent: number; avg: number; avgLabel?: string; className?: string };
export function TrafficScale({ rent, avg, avgLabel = "Durchschnitt", className }: Props) {
  const l = scaleLayout(rent, avg);
  const rating = rateRatio(Math.round(((rent - avg) / avg) * 100) / 100);
  const reduce = usePrefersReducedMotion();
  const x = useMotionValue(reduce ? l.rent : l.avg);
  const left = useTransform(x, (v) => `${v}%`);
  // Label anchored to its point: left-aligned at 0 %, centred at 50 %, right-aligned at 100 %, so it never leaves the box.
  const shift = useTransform(x, (v) => `${-v}%`);

  useEffect(() => {
    if (reduce) return void x.set(l.rent);
    const c = animate(x, l.rent, { ...springSoft, duration: 1, delay: 0.25 });
    return () => c.stop();
  }, [reduce, l.rent, x]);

  const widths = [l.ok, l.high - l.ok, 100 - l.high];
  const pct = Math.round(((rent - avg) / avg) * 100);

  return (
    <figure className={cn("flex flex-col", className)}>
      {/* The marker's box starts at its point and would reach past the right edge (a wider page on phones): clip it. */}
      <div className="relative h-[68px] overflow-x-clip" aria-hidden>
        <m.span className="absolute top-0 flex flex-col items-start" style={{ left }}>
          <m.span
            className="t-num inline-flex h-9 items-center rounded-[10px] bg-ink px-3 text-[15px]/5 font-bold whitespace-nowrap text-paper"
            style={{ x: shift }}
          >
            Deine Miete {formatChf(rent)}
          </m.span>
          <span className="ml-[-1px] h-8 w-0.5 bg-ink" />
        </m.span>
      </div>

      <div className="relative" aria-hidden>
        <div className="flex h-4 overflow-hidden rounded-full">
          {zones.map((z, i) => (
            <span key={z.rating} className={z.fill} style={{ width: `${widths[i]}%` }} />
          ))}
        </div>
        {/* the average: an ink tick through the bar */}
        <span className="absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-full border-2 border-ink bg-paper" style={{ left: `${l.avg}%` }} />
        <m.span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper bg-ink shadow-[0_1px_3px_rgb(0_0_0/0.3)]" style={{ left }} />
      </div>

      <div className="relative mt-3 h-11 text-[15px]/5" aria-hidden>
        <span className="absolute top-0 whitespace-nowrap" style={{ left: `${l.avg}%`, transform: `translateX(${-l.avg}%)` }}>
          <span className="block font-semibold">{avgLabel}</span>
          <span className="t-num text-ink-2">{formatChf(avg)}</span>
        </span>
      </div>

      {/* Phones: the yellow band is too narrow for its word, so a colour legend; from 640 px each word sits under its zone. */}
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-[13px]/5 font-semibold sm:hidden" aria-hidden>
        {zones.map((z) => (
          <span key={z.rating} className={cn("inline-flex items-center gap-1.5", z.rating === rating ? "text-ink" : "text-muted")}>
            <span className={cn("size-2.5 rounded-full", z.fill)} />
            {ratingLabel(z.rating)}
          </span>
        ))}
      </div>
      <div className="mt-1 hidden border-t border-line pt-3 text-[15px]/5 font-semibold sm:grid" style={{ gridTemplateColumns: widths.map((w) => `minmax(0,${w}fr)`).join(" ") }} aria-hidden>
        {zones.map((z) => (
          <span key={z.rating} className={cn("pr-2", z.rating === rating ? "text-ink" : "text-muted")}>
            {ratingLabel(z.rating)}
          </span>
        ))}
      </div>

      <figcaption className="sr-only">
        Deine Miete von {formatChf(rent)} liegt {pct === 0 ? "genau beim" : `${Math.abs(pct)} % ${pct > 0 ? "über dem" : "unter dem"}`} {avgLabel} von{" "}
        {formatChf(avg)}: {ratingLabel(rating)}.
      </figcaption>
    </figure>
  );
}
