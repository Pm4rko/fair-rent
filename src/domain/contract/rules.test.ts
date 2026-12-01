import { expect, it } from "vitest";
import { checkDeposit } from "./rules";

// Sample contract: net 2'150 + Nebenkosten 220 = gross 2'370 per month.
it("deposit over 3 gross monthly rents", () => expect(checkDeposit(8600, 2370)).toEqual({ ok: false, max: 7110 }));
it("deposit ok up to 3 gross monthly rents", () => expect(checkDeposit(7110, 2370).ok).toBe(true));
