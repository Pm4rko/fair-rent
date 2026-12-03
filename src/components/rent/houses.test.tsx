import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { mockMatchMedia } from "@/test/match-media";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { houseLayout } from "./houses";
import { HouseCompare } from "./HouseCompare";

describe("houseLayout", () => {
  it("overlaps fully when the rent equals the median", () =>
    expect(houseLayout(1920, 1920)).toEqual({ medianHeight: 1, yourHeight: 1, offset: 0 }));

  it("makes the higher rent the taller house", () => {
    const l = houseLayout(2150, 1920);
    expect(l.yourHeight).toBe(1);
    expect(l.medianHeight).toBeCloseTo(1920 / 2150);
    expect(l.offset).toBeGreaterThan(0);
  });

  it("makes the lower rent the smaller house", () => {
    const l = houseLayout(1700, 1920);
    expect(l.medianHeight).toBe(1);
    expect(l.yourHeight).toBeCloseTo(1700 / 1920);
  });

  it("stays inside the frame for extreme values", () => {
    for (const [r, m] of [[900, 1920], [5000, 1920], [1, 1920]]) {
      const l = houseLayout(r, m);
      expect(l.offset).toBeLessThanOrEqual(0.8);
      expect(l.offset).toBeGreaterThanOrEqual(0);
      expect(Math.min(l.medianHeight, l.yourHeight)).toBeGreaterThanOrEqual(0.55);
    }
  });
});

describe("HouseCompare", () => {
  it("names both rents and shows the final state at once under reduced motion", () => {
    mockMatchMedia({ "(prefers-reduced-motion: reduce)": true });
    render(
      <MotionProvider>
        <HouseCompare rent={2150} median={1920} />
      </MotionProvider>,
    );
    const img = screen.getByRole("img", { name: /Deine Miete CHF 2.150/ });
    expect(img).toHaveAccessibleName(/Mitte ähnlicher Wohnungen CHF 1.920/);
    // Final position at once: your house is already shifted (no slide waiting to happen).
    const yours = img.querySelector("[data-house='yours']");
    expect(yours?.getAttribute("style") ?? "").toMatch(/translateX\((?!0px)[\d.]+px\)/);
  });

  it("says so in words when the rent equals the middle (the houses fully overlap)", () => {
    render(
      <MotionProvider>
        <HouseCompare rent={1920} median={1920} />
      </MotionProvider>,
    );
    expect(screen.getByText("Deine Miete entspricht genau der Mitte")).toBeInTheDocument();
  });
});
