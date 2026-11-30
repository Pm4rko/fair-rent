import { expect, it } from "vitest";
import { sampleContract } from "./sample-contract";

it("only the deposit clause § 6 carries a letter, with the amounts from checkDeposit", () => {
  const p6 = sampleContract.find((c) => c.id === "p6");
  expect(p6?.headline).toBe("Dein Depot ist zu hoch");
  expect(p6?.letter).toContain("CHF 6'450.–");
  expect(p6?.letter).toContain("überweisen Sie mir CHF 2'150.–");
  expect(sampleContract.filter((c) => c.letter).map((c) => c.id)).toEqual(["p6"]);
});
