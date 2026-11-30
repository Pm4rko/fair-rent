import { describe, expect, it } from "vitest";
import { checkoutTotal, paymentMethodLabel } from "./checkout";

describe("checkoutTotal", () => {
  it("details", () => expect(checkoutTotal("details")).toBe(19));
  it("details + expert", () => expect(checkoutTotal("details-expert")).toBe(39));
});

describe("paymentMethodLabel", () => {
  it("invoice", () => expect(paymentMethodLabel("invoice").title).toBe("Rechnung"));
  it("twint", () =>
    expect(paymentMethodLabel("twint")).toEqual({ title: "TWINT", description: "Du bestätigst die Zahlung in der TWINT-App." }));
});
