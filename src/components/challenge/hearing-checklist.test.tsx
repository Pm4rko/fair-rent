import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, expect, it } from "vitest";
import { HearingChecklist } from "./HearingChecklist";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

it("opens the checklist and words the points from the challenge facts", () => {
  render(<HearingChecklist netRent={2150} previousRent={1890} hardship={true} />);
  fireEvent.click(screen.getByRole("button", { name: /Checkliste für die Verhandlung/ }));
  expect(screen.getByText(/Vormiete CHF 1'890 betrug und die Miete damit um 13.8 % gestiegen ist/)).toBeInTheDocument();
  expect(screen.getByText(/deine Notlage oder der Wohnungsmangel/)).toBeInTheDocument();
  expect(screen.getAllByRole("checkbox")).toHaveLength(6);
});
