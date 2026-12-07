import { describe, expect, it } from "vitest";
import { computeChallengeDeadline, daysLeftText, isNationalHoliday, thirtyDayDeadline } from "./deadline";

describe("computeChallengeDeadline", () => {
  it("running", () =>
    expect(computeChallengeDeadline("2026-11-01", "2026-11-09")).toEqual({
      status: "running", deadline: "2026-12-01", daysLeft: 22, movedFrom: null,
    }));
  it("year change", () =>
    expect(computeChallengeDeadline("2026-12-15", "2026-12-20").deadline).toBe("2027-01-14"));
  it("a 30th day on a Saturday moves to Monday", () => {
    const r = computeChallengeDeadline("2026-11-05", "2026-11-09");
    expect(r).toMatchObject({ deadline: "2026-12-07", movedFrom: "2026-12-05", daysLeft: 28 });
  });
  it("is not expired on the Monday after a weekend end", () =>
    expect(computeChallengeDeadline("2026-11-05", "2026-12-07").status).toBe("running"));
  it("expired", () => {
    const r = computeChallengeDeadline("2026-10-01", "2026-11-09");
    expect(r.status).toBe("expired");
    expect(r.daysLeft).toBe(0);
  });
  it("not started", () =>
    expect(computeChallengeDeadline("2026-12-01", "2026-11-09").status).toBe("not-started"));
});

describe("thirtyDayDeadline", () => {
  it("moves past national holidays and the weekend after them", () => {
    expect(thirtyDayDeadline("2026-11-25")).toEqual({ deadline: "2026-12-28", movedFrom: "2026-12-25" }); // Weihnachten Fr
    expect(thirtyDayDeadline("2026-12-02")).toEqual({ deadline: "2027-01-04", movedFrom: "2027-01-01" }); // Neujahr Fr
    expect(thirtyDayDeadline("2027-04-06")).toEqual({ deadline: "2027-05-07", movedFrom: "2027-05-06" }); // Auffahrt Do
  });
  it("knows Auffahrt from Easter and leaves cantonal holidays out", () => {
    expect(isNationalHoliday("2026-05-14")).toBe(true); // Auffahrt 2026
    expect(isNationalHoliday("2026-08-01")).toBe(true);
    expect(isNationalHoliday("2026-12-26")).toBe(false); // Stephanstag: not in every canton
    expect(isNationalHoliday("2026-04-03")).toBe(false); // Karfreitag: not in every canton
  });
});

describe("daysLeftText", () => {
  it("counts down and says «heute» on the last day", () => {
    expect(daysLeftText(22)).toBe("noch 22 Tage");
    expect(daysLeftText(1)).toBe("noch 1 Tag");
    expect(daysLeftText(0)).toBe("heute letzter Tag");
  });
});
