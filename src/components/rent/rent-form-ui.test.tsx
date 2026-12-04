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

describe("RentForm (card stack)", () => {
  it("shows a saved comparison in the closed cards and compares straight away", async () => {
    saved({ area: 85 });
    render(<FlowProvider><RentForm /></FlowProvider>);
    expect(await screen.findByRole("button", { name: /^Nettomiete/ })).toHaveTextContent("CHF 2'150");
    expect(screen.getByRole("button", { name: /^Wohnfläche/ })).toHaveTextContent("85 m²");
    submit();
    expect(push).toHaveBeenCalledWith("/vergleich/ergebnis", expect.anything());
    const rent = JSON.parse(sessionStorage.getItem(STORAGE_KEY)!).rent;
    expect(rent).toMatchObject({ rooms: 3.5, netRent: 2150, area: 85, canton: "ZH" });
    expect("newBuild" in rent).toBe(false);
  });

  it("opens the card with the error instead of submitting", async () => {
    render(<FlowProvider><RentForm /></FlowProvider>);
    fireEvent.click(await screen.findByRole("button", { name: "Mehr Zimmer" }));
    fireEvent.click(screen.getByRole("button", { name: /^Mietbeginn/ }));
    submit();
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Wie hoch ist deine Nettomiete/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Bitte gib die Nettomiete in Franken an, z. B. 2'150.")).toBeInTheDocument();
  });

  it("«Alles löschen» empties every card and opens Zimmer", async () => {
    saved({});
    render(<FlowProvider><RentForm /></FlowProvider>);
    fireEvent.click(await screen.findByRole("button", { name: "Alles löschen" }));
    expect(screen.getByRole("button", { name: /Wie viele Zimmer/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /^Nettomiete/ })).toHaveTextContent("Hinzufügen");
  });
});
