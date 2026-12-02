"use client";

import { animate, m, useMotionValue } from "motion/react";
import { useEffect, useId } from "react";
import { HOUSE_PATH } from "@/components/shell/BrandMark";
import { springSoft } from "@/components/motion/springs";
import { usePrefersReducedMotion } from "@/components/motion/useFinePointer";
import { formatChf } from "@/domain/money";
import { houseLayout } from "./houses";

const HOUSE_W = 128;
const HALF_H = 62;
const W = 260;
const H = 150;
const GROUND = H - 6;

/**
 * Signature of the result: the logo's two houses. Green = middle of similar flats, amber = your rent.
 * They start on top of each other (fair) and slide apart by the actual difference; the overlap turns forest green.
 */
export function HouseCompare({ rent, median }: { rent: number; median: number }) {
  const { medianHeight, yourHeight, offset } = houseLayout(rent, median);
  const reduce = usePrefersReducedMotion();
  const shift = offset * HOUSE_W * 0.82; // house widths → viewBox units at the median house's scale
  const x = useMotionValue(reduce ? shift : 0);
  const clip = `hc-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    if (reduce) {
      x.set(shift);
      return;
    }
    const controls = animate(x, shift, { ...springSoft, duration: 0.9, delay: 0.3 });
    return () => controls.stop();
  }, [reduce, shift, x]);

  // Centre the pair in the frame at its final offset.
  const s = 0.82;
  const left = (W - (HOUSE_W * s + shift)) / 2 + (HOUSE_W * s) / 2;
  const house = (height: number, cx: number) =>
    `translate(${cx} ${GROUND - HALF_H * s * height}) scale(${s * height})`;
  const label = `Deine Miete ${formatChf(rent)}, Mitte ähnlicher Wohnungen ${formatChf(median)}`;

  return (
    <figure className="flex flex-col items-center gap-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[300px]" role="img" aria-label={label}>
        <defs>
          <clipPath id={clip}>
            <path d={HOUSE_PATH} transform={house(medianHeight, left)} />
          </clipPath>
        </defs>
        <path d={HOUSE_PATH} transform={house(medianHeight, left)} fill="var(--green)" />
        <m.g data-house="yours" style={{ x }}>
          <path d={HOUSE_PATH} transform={house(yourHeight, left)} fill="var(--amber)" />
        </m.g>
        <g clipPath={`url(#${clip})`}>
          <m.g style={{ x }}>
            <path d={HOUSE_PATH} transform={house(yourHeight, left)} fill="var(--forest)" />
          </m.g>
        </g>
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm/5 text-ink-2" aria-hidden>
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded-[4px] bg-green" />
          Mitte {formatChf(median)}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded-[4px] bg-amber" />
          Deine Miete {formatChf(rent)}
        </span>
      </figcaption>
    </figure>
  );
}
