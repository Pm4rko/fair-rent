import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import ErgebnisPage from "@/app/vergleich/ergebnis/page";
import { ExpertDialogProvider } from "@/components/shell/ExpertDialog";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY, type FlowState } from "@/state/flow";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }), usePathname: () => "/vergleich/ergebnis" }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

const Wrapper = ({ children }: { children: ReactNode }) => (
  <MotionProvider>
    <FlowProvider>
      <ExpertDialogProvider>{children}</ExpertDialogProvider>
    </FlowProvider>
  </MotionProvider>
);
const seed = (s: FlowState) => sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
const rent = { rooms: 3.5, netRent: 2150, handover: null, canton: null, plz: null, place: null };

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("result on the canton map", () => {
  it("shows the map and no personal result until a canton is chosen", async () => {
    seed({ ...initialFlowState, rent });
    render(<ErgebnisPage />, { wrapper: Wrapper });
    expect(await screen.findByRole("group", { name: /Karte der Kantone/ })).toBeInTheDocument();
    expect(screen.queryByText("Durchschnitt im Kanton")).not.toBeInTheDocument();
    expect(screen.getByText(/Neue Mietverträge liegen meist darüber/)).toBeInTheDocument();
  });

  it("shows the personal result for the chosen canton", async () => {
    seed({ ...initialFlowState, rent });
    render(<ErgebnisPage />, { wrapper: Wrapper });
    fireEvent.click(await screen.findByRole("button", { name: /^Zürich:/ }));
    expect(await screen.findByRole("heading", { level: 1, name: /eher hoch/i })).toBeInTheDocument();
    expect(screen.getByText("Durchschnitt im Kanton")).toBeInTheDocument();
    expect(screen.getAllByText("CHF 1'874").length).toBeGreaterThan(0);
  });

  it("says when the chosen canton has no BFS value", async () => {
    seed({ ...initialFlowState, rent: { ...rent, rooms: 1, netRent: 900, canton: "AI" } });
    render(<ErgebnisPage />, { wrapper: Wrapper });
    expect(await screen.findByText("Kein verlässlicher Wert")).toBeInTheDocument();
    expect(screen.queryByText("Durchschnitt im Kanton")).not.toBeInTheDocument();
  });

  it("invites to sharpen the comparison when only rooms were given", async () => {
    seed({ ...initialFlowState, rent: { ...rent, canton: "ZH" } });
    render(<ErgebnisPage />, { wrapper: Wrapper });
    expect(await screen.findByRole("link", { name: "Angaben ergänzen" })).toHaveAttribute("href", "/vergleich");
    expect(screen.queryByRole("heading", { name: "So haben wir gerechnet" })).not.toBeInTheDocument();
  });

  it("shows how area and move-in date shaped the reference", async () => {
    // Demo date 2026-11-09: a contract from November 2026 is a new tenancy.
    seed({ ...initialFlowState, rent: { ...rent, rooms: 3, netRent: 1900, area: 85, handover: "2026-11-01", canton: "ZH" } });
    render(<ErgebnisPage />, { wrapper: Wrapper });
    expect(await screen.findByRole("heading", { name: "So haben wir gerechnet" })).toBeInTheDocument();
    // One calculation: price per m², times the area, then the tenancy on top of that, then the total.
    expect(screen.getByText("Preis pro m² für 3-Zimmer-Wohnungen im Kanton Zürich")).toBeInTheDocument();
    expect(screen.getByText("CHF 21.40")).toBeInTheDocument();
    expect(screen.getByText("× deine Wohnfläche 85 m²")).toBeInTheDocument();
    expect(screen.getByText("CHF 1'819")).toBeInTheDocument();
    expect(screen.getByText("Neuer Mietvertrag: solche Mieten liegen im Kanton 5 % höher")).toBeInTheDocument();
    expect(screen.getByText("Vergleichswert für deine Wohnung")).toBeInTheDocument();
    expect(screen.getByText(/Zum Vergleich: Der Durchschnitt aller 3-Zimmer-Wohnungen im Kanton Zürich/)).toBeInTheDocument();
    expect(screen.getByText("Vergleichswert im Kanton")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: /üblich/i })).toBeInTheDocument();
    expect(screen.queryByText(/Neue Mietverträge liegen meist darüber/)).not.toBeInTheDocument();
  });
});
