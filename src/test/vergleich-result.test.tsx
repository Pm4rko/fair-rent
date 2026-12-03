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
});
