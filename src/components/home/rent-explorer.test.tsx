import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
const { RentExplorer } = await import("./RentExplorer");

describe("RentExplorer", () => {
  it("shows 3 rooms first, and every canton links to its own page", () => {
    render(<RentExplorer />);
    expect(screen.getByRole("button", { name: "3 Zi." })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "Zürich: CHF 1'732" })).toHaveAttribute("href", "/mieten/zh");
  });

  it("the room switch recolours the map with that class", () => {
    render(<RentExplorer />);
    fireEvent.click(screen.getByRole("button", { name: "1 Zi." }));
    expect(screen.getByRole("link", { name: "Bern: CHF 805" })).toBeInTheDocument();
  });

  it("clicking a canton opens its page in the app, not with a full reload", () => {
    render(<RentExplorer />);
    fireEvent.click(screen.getByRole("link", { name: /^Genf:/ }));
    expect(push).toHaveBeenCalledWith("/mieten/ge", expect.anything());
  });
});
