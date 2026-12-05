import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import AnfechtungPage from "@/app/anfechtung/page";
import GesuchPage from "@/app/anfechtung/gesuch/page";
import { ExpertDialogProvider } from "@/components/shell/ExpertDialog";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY, type FlowState } from "@/state/flow";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }), usePathname: () => "/anfechtung" }));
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
afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("challenge asks for the flat's address", () => {
  const rent = { rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: "ZH" as const, plz: null, place: null };

  it("opens the form with the canton from the map preselected", async () => {
    seed({ ...initialFlowState, rent, previousRent: 1890 });
    render(<AnfechtungPage />, { wrapper: Wrapper });
    expect(await screen.findByLabelText("PLZ und Ort der Wohnung")).toHaveValue("");
    expect(screen.getByLabelText("Kanton")).toHaveValue("ZH");
  });

  it("puts the address into the petition once saved", async () => {
    seed({ ...initialFlowState, rent, previousRent: 1890 });
    const { unmount } = render(<AnfechtungPage />, { wrapper: Wrapper });
    fireEvent.change(await screen.findByLabelText("PLZ und Ort der Wohnung"), { target: { value: "8004 Zürich" } });
    fireEvent.click(screen.getByRole("button", { name: "Angaben übernehmen" }));
    unmount();
    render(<GesuchPage />, { wrapper: Wrapper });
    expect((await screen.findByRole("article", { name: "Gesuch" })).textContent).toContain("8004 Zürich");
  });
});

describe("preparing the petition (demo today 2026-11-09)", () => {
  const rent = { rooms: 3.5, netRent: 2150, canton: "ZH" as const, plz: "8004", place: "Zürich" };
  const next = () => screen.findByRole("link", { name: /Gesuch vorbereiten/ });

  it("stays open when the assessment speaks against it, and before the handover", async () => {
    seed({ ...initialFlowState, rent: { ...rent, handover: "2026-11-01" }, previousRent: 2100, hardship: false });
    const { unmount } = render(<AnfechtungPage />, { wrapper: Wrapper });
    expect(await next()).toBeInTheDocument();
    expect(screen.getByText("Eher wenig Gründe für eine Anfechtung")).toBeInTheDocument();
    unmount();
    seed({ ...initialFlowState, rent: { ...rent, handover: "2026-12-01" } });
    render(<AnfechtungPage />, { wrapper: Wrapper });
    expect(await next()).toBeInTheDocument();
  });

  it("closes once the deadline has passed and says so under the date", async () => {
    seed({ ...initialFlowState, rent: { ...rent, handover: "2026-09-01" } });
    render(<AnfechtungPage />, { wrapper: Wrapper });
    expect(await screen.findByText(/Die Frist ist abgelaufen/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Gesuch vorbereiten/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ändern" }));
    expect(screen.getByText("Die Frist für die Anfechtung ist am 01.10.2026 abgelaufen.")).toBeInTheDocument();
  });
});
