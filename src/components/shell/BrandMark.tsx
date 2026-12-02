import { useId } from "react";

/** One house of the logo, centred on (0, 0); 128 × 124 units. */
export const HOUSE_PATH =
  "M0 -62 L58 -14 Q64 -9 64 0 L64 46 Q64 62 48 62 L-48 62 Q-64 62 -64 46 L-64 0 Q-64 -9 -58 -14 Z";

type Props = { size?: number; className?: string };

/**
 * The FairRent mark: a green and an amber house overlapping; the overlap is forest green,
 * the two bars read as «=» (fair). Inline so it themes with the tokens; ids are per instance.
 */
export function BrandMark({ size = 32, className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const house = `house-${uid}`;
  const clip = `clip-${uid}`;
  return (
    <svg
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
      <use href={`#${house}`} transform="translate(158,132)" fill="var(--amber)" />
      <g clipPath={`url(#${clip})`}>
        <use href={`#${house}`} transform="translate(158,132)" fill="var(--forest)" />
      </g>
      <rect x="112" y="138" width="32" height="8" rx="2" fill="var(--bg)" />
      <rect x="112" y="154" width="32" height="8" rx="2" fill="var(--bg)" />
    </svg>
  );
}
