import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import VertragPage from "@/app/vertrag/page";
import { ClauseDetail } from "@/components/contract/ClauseDetail";
import { sampleContract } from "@/services/sample-contract";
import { setContractFile } from "@/state/contract-file";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY, type FlowState } from "@/state/flow";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, back: vi.fn() }), usePathname: () => "/" }));

const stored = (): FlowState => JSON.parse(sessionStorage.getItem(STORAGE_KEY)!);
const paidFor = (name: string, size: number): FlowState => ({
  ...initialFlowState,
  contract: { ...initialFlowState.contract, input: { kind: "file", name, size }, plan: "details-expert", paid: true },
});
function upload(file: File) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"][accept=".pdf,.jpg,.jpeg,.png,.heic"]')!;
  fireEvent.change(input, { target: { files: [file] } });
}

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  setContractFile(null);
  push.mockClear();
});

describe("contract upload", () => {
  it("a new upload clears the old result and payment", () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(paidFor("alt.pdf", 3)));
    render(<VertragPage />, { wrapper: FlowProvider });
    upload(new File(["neuer"], "neu.pdf", { type: "application/pdf" }));
    expect(stored().contract).toEqual({ ...initialFlowState.contract, input: { kind: "file", name: "neu.pdf", size: 5 } });
    expect(push).toHaveBeenCalledWith("/vertrag/vorabcheck", { transitionTypes: ["nav-forward"] });
  });

  it("re-uploading the same file after a reload keeps the payment", () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(paidFor("alt.pdf", 3)));
    render(<VertragPage />, { wrapper: FlowProvider });
    upload(new File(["abc"], "alt.pdf", { type: "application/pdf" }));
    expect(stored().contract.paid).toBe(true);
  });

  it("an invalid file shows an error and stays on the page", () => {
    render(<VertragPage />, { wrapper: FlowProvider });
    upload(new File(["x"], "vertrag.docx", { type: "application/msword" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Bitte lade ein PDF oder ein Foto hoch");
    expect(push).not.toHaveBeenCalled();
  });
});

describe("honest copy in test mode", () => {
  it("makes no storage or redaction claim while the analyzer is simulated", () => {
    render(<VertragPage />, { wrapper: FlowProvider });
    expect(screen.getByText(/weder hochgeladen noch gespeichert/)).toBeInTheDocument();
    expect(screen.queryByText(/geschwärzt|Gespeichert in der Schweiz/)).toBeNull();
  });

  it("labels a sample assessment as example, an analyzed one as AI assessment", () => {
    const clause = sampleContract.find((c) => c.id === "p6")!;
    const { rerender } = render(<ClauseDetail clause={clause} source="sample" onLetter={() => {}} />);
    expect(screen.getByText("Beispiel-Einschätzung – keine Rechtsberatung.")).toBeInTheDocument();
    rerender(<ClauseDetail clause={clause} source="analyzed" onLetter={() => {}} />);
    expect(screen.getByText(/KI-Einschätzung, mit fester Gesetzesregel abgeglichen/)).toBeInTheDocument();
  });
});
