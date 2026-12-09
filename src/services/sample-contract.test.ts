import { expect, it } from "vitest";
import { sampleContract } from "./sample-contract";

it("the deposit clause Ziff. 5 carries the letter point with the amounts from checkDeposit (gross rent)", () => {
  const p6 = sampleContract.find((c) => c.id === "p6");
  expect(p6?.headline).toBe("Dein Depot ist zu hoch");
  expect(p6?.explanation).toContain("CHF 5'400.–");
  expect(p6?.letterPoint).toContain("also CHF 5'400.–");
  expect(p6?.letterPoint).toContain("Betrag von CHF 1'800.– zurück");
  expect(sampleContract.filter((c) => c.letterPoint).map((c) => c.id)).toEqual(["p6"]);
});
