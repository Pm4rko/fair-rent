import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { compareAllCantons } from "@/domain/rent/compare";
import { CantonMap } from "./CantonMap";
import { CantonList } from "./CantonList";
import { fillFor } from "./canton-colors";
import { cantonName } from "@/domain/rent/cantons";

const cmp = compareAllCantons(2150, 3.5);

describe("CantonMap", () => {
  it("draws all 26 cantons as buttons with a spoken summary", () => {
    render(<CantonMap comparisons={cmp} selected={null} onSelect={() => {}} />);
    const map = screen.getByRole("group", { name: /Karte der Kantone/ });
    expect(within(map).getAllByRole("button")).toHaveLength(26);
    expect(screen.getByRole("button", { name: /^Zürich: Durchschnitt CHF 1'874, deine Miete \+15 %, eher hoch$/ })).toBeInTheDocument();
  });

  it("marks a canton without BFS data instead of colouring it", () => {
    render(<CantonMap comparisons={compareAllCantons(900, 1)} selected={null} onSelect={() => {}} />);
    const ai = screen.getByRole("button", { name: "Appenzell I.Rh.: zu wenig Daten" });
    expect(ai.getAttribute("fill")).toMatch(/^url\(#/);
  });

  it("selects a canton with the keyboard", () => {
    const onSelect = vi.fn();
    render(<CantonMap comparisons={cmp} selected={null} onSelect={onSelect} />);
    fireEvent.keyDown(screen.getByRole("button", { name: /^Zürich:/ }), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("ZH");
  });

  it("shows the selected canton as pressed", () => {
    render(<CantonMap comparisons={cmp} selected="BE" onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: /^Bern:/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("has a legend in words, not only colour", () => {
    render(<CantonMap comparisons={cmp} selected={null} onSelect={() => {}} />);
    for (const l of ["Üblich", "Eher hoch", "Deutlich höher", "Zu wenig Daten"]) expect(screen.getByText(l)).toBeInTheDocument();
  });
});

describe("fillFor", () => {
  it("never colours a canton without a rating", () => expect(fillFor(null, "nd")).toBe("url(#nd)"));
});

describe("CantonList", () => {
  it("sorts by difference with the canton where your rent is lowest last", () => {
    render(<CantonList comparisons={cmp} selected={null} onSelect={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Abweichung/ }));
    const rows = screen.getAllByRole("row").slice(1);
    const last = rows.at(-1)!;
    const minDiff = Math.min(...cmp.map((c) => c.diffPct!));
    const lowest = cmp.find((c) => c.diffPct === minDiff)!;
    expect(within(last).getByRole("button").textContent).toBe(cantonName(lowest.canton));
  });
});
