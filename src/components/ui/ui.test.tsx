import { useState } from "react";
import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Field } from "./Field";
import { Chip } from "./Chip";
import { FristBanner } from "./FristBanner";
import { Dialog } from "./Dialog";
import { Button } from "./Button";
import { IconTile } from "./IconTile";
import { Stepper } from "./Stepper";
import { mockMatchMedia } from "@/test/match-media";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Clock } from "lucide-react";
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

  it("cannot have aria-pressed or type overridden by callers", () => {
    render(<Chip selected aria-pressed={false} type="submit">Vielleicht</Chip>);
    const chip = screen.getByRole("button", { name: "Vielleicht" });
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(chip).toHaveAttribute("type", "button");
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

  it("closes on the backdrop only when the press started there too", () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="Backdrop">
        <p>Auswahltext</p>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Backdrop" });
    fireEvent.pointerDown(screen.getByText("Auswahltext")); // selection drag from the text …
    fireEvent.click(dialog); // … released on the backdrop
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Button", () => {
  it("renders a link when href is given", () => {
    render(<Button variant="primary" href="/vergleich" arrow>Miete vergleichen</Button>);
    expect(screen.getByRole("link", { name: "Miete vergleichen" })).toHaveAttribute("href", "/vergleich");
  });

  it("forwards aria and click props to the link", () => {
    const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(<Button variant="primary" href="/x" aria-describedby="d" data-x="1" onClick={onClick}>Los</Button>);
    const link = screen.getByRole("link", { name: "Los" });
    expect(link).toHaveAttribute("aria-describedby", "d");
    expect(link).toHaveAttribute("data-x", "1");
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalled();
  });

  it("renders a button otherwise", () => {
    render(<Button variant="secondary">Ja</Button>);
    expect(screen.getByRole("button", { name: "Ja" })).toHaveAttribute("type", "button");
  });
});

describe("IconTile", () => {
  it("supports the green tone for good news and the yellow tone for deadlines", () => {
    const { container } = render(
      <>
        <IconTile icon={Clock} tone="yellow" />
        <IconTile icon={Clock} tone="green" />
      </>,
    );
    expect(container.children[0]).toHaveClass("bg-yellow-deep");
    expect(container.children[1]).toHaveClass("bg-green-soft");
  });
});

describe("Stepper", () => {
  it("names the current step and marks earlier steps done", () => {
    render(<Stepper steps={["Hochladen", "Vorabcheck", "Ergebnis"]} current={2} />);
    const bar = screen.getByRole("progressbar", { name: "Schritt 2 von 3" });
    expect(bar).toHaveAttribute("aria-valuetext", "Schritt 2 von 3: Vorabcheck");
    expect(bar.querySelectorAll("[data-state='done']")).toHaveLength(1);
    expect(bar.querySelectorAll("[data-state='current']")).toHaveLength(1);
    expect(bar.querySelectorAll("[data-state='upcoming']")).toHaveLength(1);
  });
});

describe("Button magnet", () => {
  it("leans toward the pointer only where a page asks for it", () => {
    mockMatchMedia({ "(hover: hover) and (pointer: fine)": true });
    render(
      <MotionProvider>
        <Button variant="primary">Normal</Button>
        <Button variant="primary" magnetic>Haupt</Button>
      </MotionProvider>,
    );
    expect(screen.getByRole("button", { name: "Normal" })).not.toHaveAttribute("data-magnet", "on");
    expect(screen.getByRole("button", { name: "Haupt" })).toHaveAttribute("data-magnet", "on");
  });
});
