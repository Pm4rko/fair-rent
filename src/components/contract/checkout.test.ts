import { describe, expect, it } from "vitest";
import { paymentMethodLabel } from "./checkout";

describe("paymentMethodLabel", () => {
  it("invoice", () => expect(paymentMethodLabel("invoice").title).toBe("Rechnung"));
  it("twint", () =>
    expect(paymentMethodLabel("twint")).toEqual({ title: "TWINT", description: "Du bestätigst die Zahlung in der TWINT-App." }));
});
