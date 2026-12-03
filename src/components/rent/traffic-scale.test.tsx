import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { mockMatchMedia } from "@/test/match-media";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { scaleLayout, TrafficScale } from "./TrafficScale";

describe("scaleLayout", () => {
  it("puts the zone edges at +10 % and +25 % of the average", () => {
    const l = scaleLayout(1732, 1732);
    const chf = (pct: number) => ((pct - l.avg) / 100) * (1732 * 0.7); // the default span is 0.75 … 1.45 × average
    expect(chf(l.ok)).toBeCloseTo(173.2);
    expect(chf(l.high)).toBeCloseTo(433);
  });

  it("keeps both points on the scale, however far apart", () => {
    for (const rent of [400, 1732, 6000]) {
      const l = scaleLayout(rent, 1732);
      for (const p of [l.avg, l.rent]) {
        expect(p).toBeGreaterThan(0);
        expect(p).toBeLessThan(100);
      }
    }
  });
});

describe("TrafficScale", () => {
  it("says in words where the rent lies, for screen readers", () => {
    mockMatchMedia();
    render(
      <MotionProvider>
        <TrafficScale rent={2150} avg={1732} />
      </MotionProvider>,
    );
    // (2150 − 1732) / 1732 = 24.1 %: rather high
    expect(screen.getByText(/liegt 24 % über dem Durchschnitt von CHF 1'732: Eher hoch/)).toBeInTheDocument();
  });
});
