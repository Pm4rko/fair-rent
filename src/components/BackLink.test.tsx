import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BackLink, NavHistory } from "./BackLink";

const nav = vi.hoisted(() => ({ path: "/", back: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.path, useRouter: () => ({ back: nav.back }) }));

function visit(path: string, view: ReturnType<typeof render>) {
  nav.path = path;
  view.rerender(<NavHistory />);
}

describe("BackLink", () => {
  it("«Zurück» follows its href on the first page, then steps back inside the app", () => {
    const view = render(<NavHistory />);
    const { getByRole, unmount } = render(<BackLink href="/">Zurück</BackLink>);
    fireEvent.click(getByRole("link", { name: "Zurück" }));
    expect(nav.back).not.toHaveBeenCalled();
    unmount();

    visit("/vergleich", view);
    visit("/vergleich/ergebnis", view);
    visit("/vergleich", view); // browser back pops instead of pushing
    render(<BackLink href="/">Zurück</BackLink>);
    fireEvent.click(screen.getByRole("link", { name: "Zurück" }));
    expect(nav.back).toHaveBeenCalledTimes(1);
  });

  it("a link named after its target always goes there", () => {
    render(<BackLink href="/#mieten">Alle Kantone</BackLink>);
    fireEvent.click(screen.getByRole("link", { name: "Alle Kantone" }));
    expect(nav.back).not.toHaveBeenCalled();
  });
});
