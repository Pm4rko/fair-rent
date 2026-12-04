import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { firstOpen, SearchCards } from "./SearchCards";
import type { RentFormErrors, RentFormValues, StepKey } from "./rent-form";

const EMPTY: RentFormValues = { location: "", rooms: "", netRent: "", handover: "", canton: "", area: "" };
const ALL: StepKey[] = ["rooms", "netRent", "area", "handover"];

function Harness({ initial = EMPTY, errors = {}, onChange = vi.fn(), onClear = vi.fn() }: { initial?: RentFormValues; errors?: RentFormErrors; onChange?: (k: StepKey, v: string) => void; onClear?: () => void }) {
  const [v, setV] = useState(initial);
  const [open, setOpen] = useState<StepKey | null>("rooms");
  return (
    <form>
      <SearchCards
        id="t"
        steps={ALL}
        values={v}
        onChange={(k, value) => {
          onChange(k, value);
          setV((o) => ({ ...o, [k]: value }));
        }}
        newBuild={false}
        onNewBuild={() => {}}
        errors={errors}
        open={open}
        onOpen={setOpen}
        onClear={onClear}
      />
    </form>
  );
}

const header = (name: RegExp) => screen.getByRole("button", { name });

describe("SearchCards", () => {
  it("keeps one card open: opening Wohnfläche closes Zimmer", () => {
    render(<Harness />);
    expect(header(/Wie viele Zimmer/)).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(header(/Wohnfläche/));
    expect(header(/Wie gross ist die Wohnung/)).toHaveAttribute("aria-expanded", "true");
    expect(header(/^Zimmer/)).toHaveAttribute("aria-expanded", "false");
  });

  it("steps the rooms from a typical flat", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Mehr Zimmer" }));
    expect(onChange).toHaveBeenCalledWith("rooms", "3.5");
    expect(screen.getByRole("status")).toHaveTextContent("3.5");
  });

  it("shows values in closed cards and «Hinzufügen» for empty ones", () => {
    render(<Harness initial={{ ...EMPTY, rooms: "3.5", netRent: "2150" }} />);
    expect(header(/^Nettomiete/)).toHaveTextContent("CHF 2'150");
    expect(header(/^Wohnfläche/)).toHaveTextContent("Hinzufügen");
  });

  it("«Weiter» and «Überspringen» open the next card", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    expect(header(/Wie hoch ist deine Nettomiete/)).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(header(/^Wohnfläche/));
    fireEvent.click(screen.getByRole("button", { name: "Überspringen" }));
    expect(header(/Wann bist du eingezogen/)).toHaveAttribute("aria-expanded", "true");
  });

  it("shows an error in its card, open or closed, and clears through the bottom bar", () => {
    const onClear = vi.fn();
    render(<Harness errors={{ netRent: "Bitte gib die Nettomiete in Franken an, z. B. 2'150." }} onClear={onClear} />);
    expect(header(/^Nettomiete/)).toHaveTextContent("Bitte gib die Nettomiete in Franken an");
    fireEvent.click(screen.getByRole("button", { name: "Alles löschen" }));
    expect(onClear).toHaveBeenCalled();
  });
});

describe("firstOpen", () => {
  it("opens the first empty card, or none when all are filled", () => {
    expect(firstOpen(ALL, EMPTY)).toBe("rooms");
    expect(firstOpen(ALL, { ...EMPTY, rooms: "3", netRent: "2000" })).toBe("area");
    expect(firstOpen(ALL, { ...EMPTY, rooms: "3", netRent: "2000", area: "70", handover: "2020-01-01" })).toBeNull();
  });
});
