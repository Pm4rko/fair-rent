import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { mockMatchMedia } from "@/test/match-media";
import { magneticOffset } from "./magnetic-offset";
import { Magnetic } from "./Magnetic";
import { MotionProvider } from "./MotionProvider";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";

describe("magneticOffset", () => {
  const rect = { left: 0, top: 0, width: 200, height: 56 };
  it("is zero at the centre", () => expect(magneticOffset({ x: 100, y: 28 }, rect)).toEqual({ x: 0, y: 0 }));
  it("never exceeds the max on either axis", () => {
    const o = magneticOffset({ x: 2000, y: -900 }, rect);
    expect(Math.abs(o.x)).toBeLessThanOrEqual(6);
    expect(Math.abs(o.y)).toBeLessThanOrEqual(6);
  });
  it("points toward the pointer", () => {
    const o = magneticOffset({ x: 180, y: 10 }, rect);
    expect(o.x).toBeGreaterThan(0);
    expect(o.y).toBeLessThan(0);
  });
});

function moved() {
  render(
    <MotionProvider>
      <Magnetic>
        <button>Los</button>
      </Magnetic>
    </MotionProvider>,
  );
  const button = screen.getByRole("button", { name: "Los" });
  fireEvent.pointerMove(button, { clientX: 190, clientY: 5 });
  return button.closest("[data-magnetic]");
}

describe("Magnetic", () => {
  // Spring values land on later frames, so the test reads the switch the springs hang off, not the style.
  it("follows the pointer with a mouse and motion allowed", () => {
    mockMatchMedia({ [FINE]: true });
    expect(moved()).toHaveAttribute("data-magnet", "on");
  });

  it("stays still on a coarse pointer", () => {
    mockMatchMedia({ [FINE]: false });
    const el = moved();
    expect(el).toHaveAttribute("data-magnet", "off");
    expect(el?.getAttribute("style") ?? "").not.toMatch(/translate/);
  });

  it("stays still under reduced motion even with a fine pointer", () => {
    mockMatchMedia({ [FINE]: true, [REDUCE]: true });
    expect(moved()).toHaveAttribute("data-magnet", "off");
  });
});
