import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RentExplorer } from "./RentExplorer";

describe("RentExplorer", () => {
  it("starts on Zürich, 3 rooms, with the BFS value", () => {
    render(<RentExplorer />);
    expect(screen.getByLabelText("Kanton")).toHaveValue("ZH");
    expect(screen.getByRole("button", { name: /^3 Zimmer/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("CHF 1'732")).toBeInTheDocument();
  });

  it("a bar picks the room count, the list picks the canton", () => {
    render(<RentExplorer />);
    fireEvent.click(screen.getByRole("button", { name: /^1 Zimmer/ }));
    fireEvent.change(screen.getByLabelText("Kanton"), { target: { value: "BE" } });
    expect(screen.getByText("CHF 805")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Nettomiete für 1 Zimmer je Kanton/ })).toBeInTheDocument();
  });
});
