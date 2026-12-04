import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY } from "@/state/flow";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
const { RentForm } = await import("./RentForm");

afterEach(() => {
  sessionStorage.clear();
  push.mockReset();
});

const saved = (rent: object) => sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...initialFlowState, rent: { rooms: 3.5, netRent: 2150, handover: null, canton: "ZH", plz: null, place: null, ...rent } }));
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Miete vergleichen" }));
const stored = () => JSON.parse(sessionStorage.getItem(STORAGE_KEY)!).rent;

describe("RentForm", () => {
  it("shows a saved comparison and compares straight away", async () => {
    saved({ area: 85 });
    render(<FlowProvider><RentForm /></FlowProvider>);
    expect(await screen.findByLabelText("Nettomiete pro Monat")).toHaveValue("CHF 2'150");
    expect(screen.getByLabelText("Wohnfläche")).toHaveValue("85");
    expect(screen.getByRole("button", { name: "3.5" })).toHaveAttribute("aria-pressed", "true");
    submit();
    expect(push).toHaveBeenCalledWith("/vergleich/ergebnis", expect.anything());
    expect(stored()).toMatchObject({ rooms: 3.5, netRent: 2150, area: 85, canton: "ZH" });
    expect("newBuild" in stored()).toBe(false);
  });

  it("explains what is missing and focuses the first field instead of submitting", async () => {
    render(<FlowProvider><RentForm /></FlowProvider>);
    fireEvent.click(await screen.findByRole("button", { name: "4" }));
    submit();
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText("Bitte gib die Nettomiete in Franken an, z. B. 2'150.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nettomiete pro Monat")).toHaveFocus();
  });

  it("saves the Neubau switch", async () => {
    saved({});
    render(<FlowProvider><RentForm /></FlowProvider>);
    const sw = await screen.findByRole("switch", { name: "Erstbezug eines Neubaus" });
    fireEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    submit();
    expect(stored().newBuild).toBe(true);
  });
});
