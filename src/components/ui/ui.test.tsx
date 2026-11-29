import { useState } from "react";
import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Field } from "./Field";
import { Chip } from "./Chip";
import { FristBanner } from "./FristBanner";
import { Dialog } from "./Dialog";
import { Button } from "./Button";
import type { DeadlineInfo } from "@/domain/deadline/deadline";

// jsdom has no showModal/close; minimal stand-in that mirrors the native open attribute and close event.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

const running: DeadlineInfo = { status: "running", deadline: "2026-12-01", daysLeft: 22, endsOnWeekend: false };

describe("Field", () => {
  it("links label and input and shows the error with aria-invalid", () => {
    render(<Field label="Nettomiete pro Monat" hint="Ohne Nebenkosten." error="Bitte gib einen Betrag ein." />);
    const input = screen.getByLabelText("Nettomiete pro Monat");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/Bitte gib einen Betrag ein\./);
    expect(screen.getByText("Bitte gib einen Betrag ein.")).toBeVisible();
  });

  it("is not invalid without an error", () => {
    render(<Field label="PLZ oder Ort" />);
    expect(screen.getByLabelText("PLZ oder Ort")).not.toHaveAttribute("aria-invalid");
  });
});

describe("Chip", () => {
  it("toggles aria-pressed", () => {
    function Toggle() {
      const [on, setOn] = useState(false);
      return <Chip selected={on} onClick={() => setOn(!on)}>3.5</Chip>;
    }
    render(<Toggle />);
    const chip = screen.getByRole("button", { name: "3.5" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
  });
});

describe("FristBanner", () => {
  it("renders nothing when the deadline has expired", () => {
    const { container } = render(
      <FristBanner deadline={{ ...running, status: "expired", daysLeft: 0 }} text="x" href="/anfechten" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the remaining days while running", () => {
    render(<FristBanner deadline={running} text="Du bist am 01.11.2026 eingezogen." href="/anfechten" />);
    expect(screen.getByText(/noch 22 Tage/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Anfechtung prüfen/ })).toHaveAttribute("href", "/anfechten");
  });

  it("says «heute» on the last day", () => {
    render(<FristBanner deadline={{ ...running, daysLeft: 0 }} text="x" href="/anfechten" />);
    expect(screen.getByText(/heute letzter Tag/)).toBeInTheDocument();
  });
});

describe("Dialog", () => {
  it("is named by its title and closes via «Schliessen»", () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="Von Fachperson bestätigen lassen">
        <p>Inhalt</p>
      </Dialog>,
    );
    expect(screen.getByRole("dialog", { name: "Von Fachperson bestätigen lassen" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Schliessen" }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Button", () => {
  it("renders a link when href is given", () => {
    render(<Button variant="primary" href="/vergleich" arrow>Miete vergleichen</Button>);
    expect(screen.getByRole("link", { name: "Miete vergleichen" })).toHaveAttribute("href", "/vergleich");
  });

  it("renders a button otherwise", () => {
    render(<Button variant="secondary">Ja</Button>);
    expect(screen.getByRole("button", { name: "Ja" })).toHaveAttribute("type", "button");
  });
});
