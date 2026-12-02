"use client";

import { m } from "motion/react";
import { useId } from "react";
import { springSoft } from "@/components/motion/springs";
import { usePrefersReducedMotion } from "@/components/motion/useFinePointer";

/** One house of the logo, centred on (0, 0); 128 × 124 units. */
export const HOUSE_PATH =
  "M0 -62 L58 -14 Q64 -9 64 0 L64 46 Q64 62 48 62 L-48 62 Q-64 62 -64 46 L-64 0 Q-64 -9 -58 -14 Z";

type Props = { size?: number; className?: string; animate?: boolean };

/**
 * The FairRent mark: a green and an amber house overlapping; the overlap is forest green,
 * the two bars read as «=» (fair). Inline so it themes with the tokens; ids are per instance.
 */
export function BrandMark({ size = 32, className, animate: wantsAnimation = false }: Props) {
  // Under reduced motion the mark is simply there, assembled.
  const reduce = usePrefersReducedMotion();
  const animate = wantsAnimation && !reduce;
  // Assembly on first paint: the amber house slides in behind the green one, then the overlap and the «=» appear.
  const slide = animate ? { initial: { x: 40, opacity: 0 }, animate: { x: 0, opacity: 1 }, transition: springSoft } : {};
  const after = (delay: number) =>
    animate ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.25, delay } } : {};
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const house = `house-${uid}`;
  const clip = `clip-${uid}`;
  return (
    <svg
      // Remount when the mode changes (e.g. reduced motion known only after hydration), so no half-run entrance stays frozen.
      key={animate ? "enter" : "still"}
      viewBox="30 55 196 154"
      width={size}
      height={(size * 154) / 196}
      className={className}
      aria-hidden
      focusable="false"
    >
      <defs>
        <path id={house} d={HOUSE_PATH} />
        <clipPath id={clip}>
          <use href={`#${house}`} transform="translate(98,132)" />
        </clipPath>
      </defs>
      <use href={`#${house}`} transform="translate(98,132)" fill="var(--green)" />
      <m.g {...slide}>
        <use href={`#${house}`} transform="translate(158,132)" fill="var(--amber)" />
      </m.g>
      <m.g clipPath={`url(#${clip})`} {...after(0.35)}>
        <use href={`#${house}`} transform="translate(158,132)" fill="var(--forest)" />
      </m.g>
      <m.g {...after(0.5)}>
        <rect x="112" y="138" width="32" height="8" rx="2" fill="var(--bg)" />
        <rect x="112" y="154" width="32" height="8" rx="2" fill="var(--bg)" />
      </m.g>
    </svg>
  );
}
