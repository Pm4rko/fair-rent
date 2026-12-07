import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import GesuchPage from "@/app/anfechtung/gesuch/page";
import VertragErgebnisPage from "@/app/vertrag/ergebnis/page";
import VorabcheckPage from "@/app/vertrag/vorabcheck/page";
import { ExpertDialogProvider } from "@/components/shell/ExpertDialog";
import { services } from "@/services";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY, type FlowState } from "@/state/flow";

const push = vi.fn();
const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace, back: vi.fn() }), usePathname: () => "/" }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

const Wrapper = ({ children }: { children: ReactNode }) => (
  <FlowProvider>
    <ExpertDialogProvider>{children}</ExpertDialogProvider>
  </FlowProvider>
);
const stored = (): FlowState => JSON.parse(sessionStorage.getItem(STORAGE_KEY)!);
const seed = (s: FlowState) => sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  push.mockClear();
  replace.mockClear();
  vi.restoreAllMocks();
});

describe("contract check is free", () => {
  it("opens the full result without any payment", async () => {
    seed({ ...initialFlowState, contract: { input: { kind: "sample" } } });
    const pay = vi.spyOn(services.payment, "pay");
    render(<VorabcheckPage />, { wrapper: Wrapper });
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/vertrag/ergebnis"));
    cleanup();
    render(<VertragErgebnisPage />, { wrapper: Wrapper });
    expect(await screen.findByText(/Klauseln geprüft/)).toBeInTheDocument();
    expect(pay).not.toHaveBeenCalled();
  });

  it("asks the expert with e-mail and the reduced price, and promises no answer date", async () => {
    seed({ ...initialFlowState, contract: { input: { kind: "sample" } } });
    const request = vi.spyOn(services.expertReview, "request");
    render(<VertragErgebnisPage />, { wrapper: Wrapper });
    fireEvent.click(await screen.findByRole("button", { name: /Von Fachperson prüfen lassen/ }));
    fireEvent.click(screen.getByRole("button", { name: "Anfrage senden" }));
    expect(screen.getByText(/Bitte gib deine E-Mail-Adresse an/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("E-Mail für die Antwort"), { target: { value: "mia@beispiel.ch" } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Reduzierter Preis/ }));
    fireEvent.click(screen.getByRole("button", { name: "Anfrage senden" }));
    expect(await screen.findByText("Anfrage gesendet")).toBeInTheDocument();
    expect(request).toHaveBeenCalledWith({ topic: "vertrag", email: "mia@beispiel.ch", message: undefined, reduced: true });
    expect(screen.queryByText(/Werktag|Antwort bis/)).toBeNull();
  });
});

describe("Begleitung", () => {
  it("pays with the chosen method and persists begleitungPaid", async () => {
    seed({
      ...initialFlowState,
      rent: { plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: "ZH" },
      previousRent: 1890,
      challenge: { ...initialFlowState.challenge, filing: "begleitung" },
    });
    const pay = vi.spyOn(services.payment, "pay");
    render(<GesuchPage />, { wrapper: Wrapper });
    fireEvent.click(await screen.findByRole("radio", { name: /PostFinance/ }));
    fireEvent.click(screen.getByRole("button", { name: /Mit Begleitung einreichen/ }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/anfechtung/bereit", { transitionTypes: ["nav-forward"] }));
    expect(pay).toHaveBeenCalledWith({ product: "begleitung", method: "postfinance", amountChf: 49 });
    // The flow is written to storage in an effect after the state update: wait for it rather than race it.
    await waitFor(() => expect(stored().challenge.begleitungPaid).toBe(true));
  });

  it("charges the reduced price when chosen", async () => {
    seed({
      ...initialFlowState,
      rent: { plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: "ZH" },
      challenge: { ...initialFlowState.challenge, filing: "begleitung" },
    });
    const pay = vi.spyOn(services.payment, "pay");
    render(<GesuchPage />, { wrapper: Wrapper });
    fireEvent.click(await screen.findByRole("checkbox", { name: /Reduzierter Preis/ }));
    fireEvent.click(screen.getByRole("button", { name: /Mit Begleitung einreichen – CHF 25/ }));
    await waitFor(() => expect(pay).toHaveBeenCalledWith({ product: "begleitung", method: "twint", amountChf: 25 }));
  });
});
