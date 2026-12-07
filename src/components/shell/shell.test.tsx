import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { activeKey } from "./nav-items";
import { TabBar } from "./TabBar";
import { Logo } from "./Logo";
import { Footer } from "./Footer";
import { BrandMark } from "./BrandMark";
import { ExpertDialogProvider, useExpertDialog } from "./ExpertDialog";

vi.mock("next/navigation", () => ({ usePathname: () => "/vergleich/ergebnis" }));

// jsdom has no showModal/close; same stand-in as ui.test.tsx.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

describe("activeKey", () => {
  it("maps paths to nav keys", () => {
    expect(activeKey("/vergleich/ergebnis")).toBe("vergleich");
    expect(activeKey("/naechste-schritte")).toBe("hilfe");
    expect(activeKey("/")).toBe("start");
  });
});

describe("TabBar", () => {
  it("renders 5 links with the short labels and marks the active one", () => {
    render(<TabBar />);
    const links = within(screen.getByRole("navigation")).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual(["Start", "Vergleich", "Vertrag", "Anfechten", "Hilfe"]);
    expect(screen.getByRole("link", { name: "Vergleich" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Start" })).not.toHaveAttribute("aria-current");
  });
});

function Opener() {
  const { open } = useExpertDialog();
  return <button onClick={() => open("vertrag")}>öffnen</button>;
}

describe("ExpertDialog", () => {
  it("sends the request without promising an answer date and resets when reopened", async () => {
    render(
      <ExpertDialogProvider>
        <Opener />
      </ExpertDialogProvider>,
    );
    fireEvent.click(screen.getByText("öffnen"));
    expect(screen.getByText("Testmodus – es wird nichts gesendet.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("E-Mail für die Antwort", { selector: "input" }), { target: { value: "mia@beispiel.ch" } });
    fireEvent.click(screen.getByRole("button", { name: /Anfrage senden/ }));
    expect(await screen.findByText("Anfrage gesendet")).toBeInTheDocument();
    expect(screen.queryByText(/Antwort bis|Werktag/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Schliessen", hidden: true }));
    fireEvent.click(screen.getByText("öffnen"));
    expect(screen.getByRole("button", { name: /Anfrage senden/ })).toBeEnabled();
    expect(screen.queryByText(/Anfrage gesendet/)).not.toBeInTheDocument();
  });
});

describe("Logo", () => {
  it("links home with an accessible name and renders two marks without id clashes", () => {
    render(
      <>
        <Logo />
        <BrandMark />
      </>,
    );
    expect(screen.getByRole("link", { name: "FairRent – Startseite" })).toHaveAttribute("href", "/");
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("Footer", () => {
  it("lists the three columns and the legal links", () => {
    render(
      <ExpertDialogProvider>
        <Footer />
      </ExpertDialogProvider>,
    );
    for (const h of ["Unterstützung", "Rechtliches"]) expect(screen.getByRole("heading", { name: h })).toBeInTheDocument();
    // The tools are in the main navigation; the footer does not repeat them.
    expect(screen.queryByRole("link", { name: "Miete vergleichen" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Datenschutzerklärung" })).toHaveAttribute("href", "/datenschutz");
    expect(screen.getByRole("link", { name: "Nutzungsbedingungen" })).toHaveAttribute("href", "/nutzungsbedingungen");
    expect(screen.getByRole("link", { name: "Cookie-Einstellungen" })).toHaveAttribute("href", "/cookies");
    expect(screen.getByRole("link", { name: "Miete teilen" })).toHaveAttribute("href", "/miete-teilen");
    expect(screen.getByText(/Kantonsgrenzen: © swisstopo/)).toBeInTheDocument();
  });
});
