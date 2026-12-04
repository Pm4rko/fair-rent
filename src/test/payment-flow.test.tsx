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
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, back: vi.fn() }), usePathname: () => "/" }));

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
  vi.restoreAllMocks();
});

describe("contract checkout", () => {
  it("paying details + expert orders the expert review and Ergebnis shows the answer date", async () => {
    seed({ ...initialFlowState, contract: { ...initialFlowState.contract, input: { kind: "sample" }, plan: "details-expert", method: "card" } });
    const pay = vi.spyOn(services.payment, "pay");
    const request = vi.spyOn(services.expertReview, "request");
    render(<VorabcheckPage />, { wrapper: Wrapper });
    fireEvent.click(await screen.findByRole("button", { name: /bezahlen/ }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/vertrag/ergebnis", { transitionTypes: ["nav-forward"] }));
    expect(pay).toHaveBeenCalledWith({ plan: "details-expert", method: "card", amountChf: 39 });
    expect(request).toHaveBeenCalledWith({ topic: "vertrag" });
    await waitFor(() => expect(stored().contract).toMatchObject({ paid: true, expertAnswerBy: "2026-11-11" }));

    cleanup();
    render(<VertragErgebnisPage />, { wrapper: Wrapper });
    expect(await screen.findByText("Antwort bis 11.11.2026")).toBeInTheDocument();
  });

  it("a failed expert request after payment leaves a retry row on Ergebnis", async () => {
    seed({ ...initialFlowState, contract: { ...initialFlowState.contract, input: { kind: "sample" }, plan: "details-expert", paid: true } });
    const request = vi.spyOn(services.expertReview, "request").mockRejectedValueOnce(new Error("offline"));
    render(<VertragErgebnisPage />, { wrapper: Wrapper });
    const retry = await screen.findByRole("button", { name: /Fachperson nochmals anfragen/ });
    fireEvent.click(retry);
    expect(await screen.findByRole("alert")).toHaveTextContent("nicht gesendet");
    fireEvent.click(retry);
    expect(await screen.findByText("Antwort bis 11.11.2026")).toBeInTheDocument();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("a redirect result navigates to the provider instead of unlocking", async () => {
    seed({ ...initialFlowState, contract: { ...initialFlowState.contract, input: { kind: "sample" } } });
    vi.spyOn(services.payment, "pay").mockResolvedValueOnce({ status: "redirect", url: "https://pay.example/checkout" });
    const assign = vi.fn();
    vi.spyOn(window, "location", "get").mockReturnValue({ ...window.location, assign });
    render(<VorabcheckPage />, { wrapper: Wrapper });
    fireEvent.click(await screen.findByRole("button", { name: /bezahlen/ }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith("https://pay.example/checkout"));
    expect(stored().contract.paid).toBe(false);
    expect(push).not.toHaveBeenCalled();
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
    expect(pay).toHaveBeenCalledWith({ plan: "begleitung", method: "postfinance", amountChf: 49 });
    // The flow is written to storage in an effect after the state update: wait for it rather than race it.
    await waitFor(() => expect(stored().challenge.begleitungPaid).toBe(true));
  });
});
