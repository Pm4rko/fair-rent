import { useId } from "react";

/** One house of the logo, centred on (0, 0); 128 × 124 units. */
export const HOUSE_PATH =
  "M0 -62 L58 -14 Q64 -9 64 0 L64 46 Q64 62 48 62 L-48 62 Q-64 62 -64 46 L-64 0 Q-64 -9 -58 -14 Z";

/**
 * The FairRent mark: a green and a yellow house; where they overlap the two colours mix and a forest «=» says «fair».
 * The brand yellow needs a dark ground, so on light pages pass `tile`: the mark then sits on a forest app-icon tile.
 * Inline so it themes with the tokens; ids are per instance.
 */
export function BrandMark({ size = 32, tile = false, className }: { size?: number; tile?: boolean; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const house = `house-${uid}`;
  const clip = `clip-${uid}`;
  return (
    <svg
      viewBox={tile ? "0 4 256 256" : "30 55 196 154"}
      width={size}
      height={tile ? size : (size * 154) / 196}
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
      {tile && <rect y="4" width="256" height="256" rx="58" fill="var(--forest)" />}
      <use href={`#${house}`} transform="translate(98,132)" fill="var(--green)" />
      <use href={`#${house}`} transform="translate(158,132)" fill="var(--yellow)" />
      {/* The clip lives on a plain group: on the transformed <use> it would be shifted by that transform too. */}
      <g clipPath={`url(#${clip})`}>
        <use href={`#${house}`} transform="translate(158,132)" fill="var(--logo-overlap)" />
      </g>
      <rect x="112" y="138" width="32" height="8" rx="2" fill="var(--forest)" />
      <rect x="112" y="154" width="32" height="8" rx="2" fill="var(--forest)" />
    </svg>
  );
}
