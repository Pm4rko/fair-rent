import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY } from "@/state/flow";

vi.mock("@/app/miete-teilen/actions", () => ({ shareRentAction: vi.fn() }));
const { ShareRentForm } = await import("./ShareRentForm");

afterEach(() => sessionStorage.clear());

describe("ShareRentForm", () => {
  it("is prefilled from the comparison once the flow has loaded", async () => {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...initialFlowState, rent: { rooms: 3.5, netRent: 2150, handover: "2026-11-01", canton: "ZH", plz: null, place: null } }),
    );
    render(
      <FlowProvider>
        <ShareRentForm alreadyShared={false} />
      </FlowProvider>,
    );
    expect(await screen.findByDisplayValue("Zürich")).toBeInTheDocument();
    expect(screen.getByLabelText("Zimmer")).toHaveValue("3.5");
    expect(screen.getByLabelText("Nettomiete pro Monat")).toHaveValue("2150");
    expect(screen.getByLabelText("Jahr des Mietbeginns")).toHaveValue("2026");
  });
});
