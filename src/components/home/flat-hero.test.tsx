import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "@/test/match-media";
import { FlatHero } from "./FlatHero";

const three = vi.hoisted(() => ({ loaded: vi.fn() }));
vi.mock("three", () => {
  three.loaded();
  return {};
});

afterEach(() => vi.useRealTimers());

describe("FlatHero", () => {
  it("shows the headline over the poster straight away", () => {
    mockMatchMedia();
    render(
      <FlatHero>
        <h1 id="hero">Ist deine Miete fair?</h1>
      </FlatHero>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Ist deine Miete fair?" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Ist deine Miete fair?" })).toBeInTheDocument();
    expect(document.querySelector('img[src*="flat-poster"]')).not.toBeNull();
  });

  it("never loads three.js under reduced motion: the poster stays", async () => {
    vi.useFakeTimers();
    mockMatchMedia({ "(prefers-reduced-motion: reduce)": true });
    render(
      <FlatHero>
        <h1 id="hero">Ist deine Miete fair?</h1>
      </FlatHero>,
    );
    await vi.runAllTimersAsync();
    expect(three.loaded).not.toHaveBeenCalled();
  });
});
