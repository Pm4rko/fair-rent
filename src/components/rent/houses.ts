export type HouseLayout = { medianHeight: number; yourHeight: number; offset: number };

/**
 * Geometry of the two-house comparison. Heights are fractions of the frame (the dearer house is 1, the other
 * proportional, never below 0.55 so it stays readable). `offset` is how far your house sits from the median one,
 * in house widths: 0 when equal (full overlap = the logo), up to 0.8 from 25 % difference on.
 */
export function houseLayout(rent: number, median: number): HouseLayout {
  const top = Math.max(rent, median);
  const height = (v: number) => Math.max(0.55, v / top);
  return {
    medianHeight: height(median),
    yourHeight: height(rent),
    offset: Math.min(Math.abs(rent - median) / median / 0.25, 1) * 0.8,
  };
}
