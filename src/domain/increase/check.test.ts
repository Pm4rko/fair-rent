import { describe, expect, it } from "vitest";
import { allowedByRate, checkIncrease, type IncreaseInput } from "./check";

const base: IncreaseInput = { received: "2026-11-02", effective: "2027-04-01", oldRent: 2000, newRent: 2060, officialForm: "ja", reason: "referenzzins", contractRate: 1.0 };

describe("checkIncrease", () => {
  it("accepts a timely increase within the reference rate and computes the 30-day deadline", () => {
    const c = checkIncrease(base, "2026-11-09");
    expect(c).toMatchObject({ increaseChf: 60, increasePct: 3, deadline: "2026-12-02", daysLeft: 23, expired: false, verdict: "unauffaellig" });
  });

  it("is void without the official form or without a reason", () => {
    expect(checkIncrease({ ...base, officialForm: "nein" }, "2026-11-09").verdict).toBe("nichtig");
    expect(checkIncrease({ ...base, reason: "keine" }, "2026-11-09").verdict).toBe("nichtig");
  });

  it("flags an increase above what the reference rate allows, too short notice, and an unchanged rate", () => {
    expect(allowedByRate(1.0, 1.25)).toBe(3);
    expect(checkIncrease({ ...base, newRent: 2200 }, "2026-11-09").verdict).toBe("anfechtbar");
    expect(checkIncrease({ ...base, effective: "2027-01-01" }, "2026-11-09").findings.some((f) => f.title === "Zu kurzfristig")).toBe(true);
    expect(checkIncrease({ ...base, contractRate: 1.25 }, "2026-11-09").verdict).toBe("anfechtbar");
  });

  it("stays open when facts are missing, and reports an expired deadline", () => {
    expect(checkIncrease({ ...base, contractRate: null }, "2026-11-09").verdict).toBe("unklar");
    expect(checkIncrease(base, "2026-12-03").expired).toBe(true);
  });
});

import { buildIncreaseLetter } from "./letter";

describe("buildIncreaseLetter", () => {
  it("writes the challenge with the amounts once, and a void notice to the landlord", () => {
    const c = checkIncrease({ ...base, newRent: 2150 }, "2026-11-09");
    const l = buildIncreaseLetter({ ...base, newRent: 2150 }, c, "2026-11-09");
    expect(l.subject).toBe("Anfechtung einer Mietzinserhöhung (Art. 270b OR)");
    expect(l.body).toContain("von CHF 2'000 auf CHF 2'150");
    expect(l.body).not.toContain("CHF CHF");
    const v = { ...base, officialForm: "nein" as const };
    expect(buildIncreaseLetter(v, checkIncrease(v, "2026-11-09"), "2026-11-09").subject).toContain("nichtig");
  });
});
