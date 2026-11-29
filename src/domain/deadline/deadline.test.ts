import { describe, expect, it } from "vitest";
import { computeChallengeDeadline } from "./deadline";

describe("computeChallengeDeadline", () => {
  it("running", () =>
    expect(computeChallengeDeadline("2026-11-01", "2026-11-09")).toEqual({
      status: "running", deadline: "2026-12-01", daysLeft: 22, endsOnWeekend: false,
    }));
  it("year change", () =>
    expect(computeChallengeDeadline("2026-12-15", "2026-12-20").deadline).toBe("2027-01-14"));
  it("weekend", () => {
    const r = computeChallengeDeadline("2026-11-05", "2026-11-09");
    expect(r.deadline).toBe("2026-12-05");
    expect(r.endsOnWeekend).toBe(true);
  });
  it("expired", () => {
    const r = computeChallengeDeadline("2026-10-01", "2026-11-09");
    expect(r.status).toBe("expired");
    expect(r.daysLeft).toBe(0);
  });
  it("not started", () =>
    expect(computeChallengeDeadline("2026-12-01", "2026-11-09").status).toBe("not-started"));
});
