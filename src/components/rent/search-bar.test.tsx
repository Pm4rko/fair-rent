import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { FlowProvider } from "@/state/FlowProvider";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
const { QuickRentForm } = await import("./RentForm");

afterEach(() => {
  sessionStorage.clear();
  push.mockReset();
});

// Both the bar and the phone pill are in the DOM (CSS picks one); the bar is the form with the «Zimmer» segment.
const bar = () => within(screen.getAllByRole("button", { name: /^Zimmer/ })[0].closest("form")!);

async function setup() {
  render(<FlowProvider><QuickRentForm /></FlowProvider>);
  await new Promise((r) => setTimeout(r, 0)); // the flow loads from storage after mount
}

describe("Start page search bar", () => {
  it("goes straight to the result with rooms and rent", async () => {
    await setup();
    fireEvent.click(bar().getByRole("button", { name: /^Zimmer/ }));
    fireEvent.click(bar().getByRole("button", { name: "3.5" }));
    expect(bar().getByLabelText("Nettomiete")).toHaveFocus();
    fireEvent.change(bar().getByLabelText("Nettomiete"), { target: { value: "2150" } });
    fireEvent.click(bar().getByRole("button", { name: /Miete vergleichen|Vergleichen/ }));
    expect(push).toHaveBeenCalledWith("/vergleich/ergebnis", expect.anything());
  });

  it("hands incomplete input to /vergleich", async () => {
    await setup();
    fireEvent.click(bar().getByRole("button", { name: /^Zimmer/ }));
    fireEvent.click(bar().getByRole("button", { name: "3.5" }));
    fireEvent.click(bar().getByRole("button", { name: /Miete vergleichen|Vergleichen/ }));
    expect(push).toHaveBeenCalledWith("/vergleich#zimmer=3.5", expect.anything());
  });

  it("closes the panel on Escape", async () => {
    await setup();
    fireEvent.click(bar().getByRole("button", { name: /^Zimmer/ }));
    expect(screen.getByRole("group", { name: "Anzahl Zimmer wählen" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(bar().getByRole("button", { name: /^Zimmer/ })).toHaveAttribute("aria-expanded", "false");
  });
});
