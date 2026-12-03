import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY } from "@/state/flow";
import { ProgressCards } from "./ProgressCards";

const rent = { rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: "BE" as const, plz: null, place: null };
afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("Konto progress cards", () => {
  it("show the comparison made in this browser right after sign-up, before the account has saved it", async () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...initialFlowState, rent }));
    render(
      <FlowProvider>
        <ProgressCards saved={null} reminder={null} reminderSimulated />
      </FlowProvider>,
    );
    expect(await screen.findByText("3.5 Zimmer · Nettomiete CHF 2'150 · Kanton Bern")).toBeInTheDocument();
    expect(screen.getByText(/Frist bis 01\.12\.2026/)).toBeInTheDocument();
  });

  it("fall back to the saved progress when this browser has none", async () => {
    render(
      <FlowProvider>
        <ProgressCards saved={{ ...rent, canton: null, rooms: 5.5 }} reminder="2026-11-24" reminderSimulated />
      </FlowProvider>,
    );
    expect(await screen.findByText("5+ Zimmer · Nettomiete CHF 2'150")).toBeInTheDocument();
    expect(screen.getByText(/Erinnerung für den 24\.11\.2026 gewünscht/)).toBeInTheDocument();
    expect(screen.getByText("Testmodus – es wird keine E-Mail verschickt.")).toBeInTheDocument();
  });
});
