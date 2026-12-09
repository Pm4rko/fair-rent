import { expect, it } from "vitest";
import { sampleContract } from "./sample-contract";

it("only the deposit clause Ziff. 5 carries a letter, with the amounts from checkDeposit (gross rent)", () => {
  const p6 = sampleContract.find((c) => c.id === "p6");
  expect(p6?.headline).toBe("Dein Depot ist zu hoch");
  expect(p6?.explanation).toContain("CHF 5'400.–");
  expect(p6?.letter).toContain("CHF 5'400.–");
  expect(p6?.letter).toContain("überweisen Sie mir CHF 1'800.–");
  expect(sampleContract.filter((c) => c.letter).map((c) => c.id)).toEqual(["p6"]);
});
