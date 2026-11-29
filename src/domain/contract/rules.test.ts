import { expect, it } from "vitest";
import { checkDeposit } from "./rules";

it("deposit over 3 months", () => expect(checkDeposit(8600, 2150)).toEqual({ ok: false, max: 6450 }));
it("deposit ok", () => expect(checkDeposit(6450, 2150).ok).toBe(true));
