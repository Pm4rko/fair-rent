import { describe, expect, it, vi } from "vitest";
import { selectClock } from "./clock";
import { services } from "./index";
import { isIsoDate } from "@/domain/date";
import { prices } from "./types";

describe("services (demo)", () => {
  it("clock defaults to demo today", () => {
    expect(services.clock.today()).toBe("2026-11-09");
  });

  it("rentData uses the real BFS averages for all cantons", () => {
    const c = services.rentData.compare(2150, 3.5);
    expect(c).toHaveLength(26);
    expect(c.find((x) => x.canton === "ZH")?.avg).toBe(1874);
    expect(services.rentData.isSimulated).toBe(false);
    expect(services.rentData.describe()).toBe("BFS, Strukturerhebung 2024");
  });

  it("precheck counts sample contract", async () => {
    const p = await services.contractAnalyzer.precheck({ kind: "sample" });
    expect(p).toMatchObject({ source: "sample", totalClauses: 14, counts: { auffaellig: 2, pruefen: 1, ok: 11 } });
    expect(p.fileName).toBe("Mietvertrag_Beispiel.pdf");
  });

  it("analyze uses file name, sample clauses, deletes in 30 days", async () => {
    const a = await services.contractAnalyzer.analyze({ kind: "file", files: [new File([], "mein.pdf")] });
    expect(a.fileName).toBe("mein.pdf");
    expect(a.source).toBe("sample");
    expect(a.clauses).toHaveLength(14);
    expect(a.deletesOn).toBe("2026-12-09");
    const c = a.clauses.find((x) => x.paragraph === "§ 6");
    expect(c?.law?.article).toBe("Art. 257e Abs. 2 OR");
  });

  it("reminders, expert review, payment", async () => {
    expect((await services.reminders.schedule({ deadline: "2026-12-01" })).remindOn).toEqual(["2026-11-22", "2026-11-28"]);
    expect(await services.expertReview.request({ topic: "vertrag", email: "a@b.ch", reduced: false })).toEqual({ status: "requested" });
    expect(await services.payment.pay({ product: "begleitung", method: "twint", amountChf: prices.begleitung })).toEqual({ status: "paid" });
  });

  it("every service except the BFS rent data is simulated, including the fixed demo clock", () => {
    for (const [name, s] of Object.entries(services)) expect(s.isSimulated).toBe(name !== "rentData");
    expect(selectClock("2026-12-24").isSimulated).toBe(true);
    expect(selectClock("system").isSimulated).toBe(false);
  });

  it("selectClock validates the demo date config", () => {
    for (const unset of [undefined, "", "today", "2026-13-45", "system"]) expect(selectClock(unset).isSimulated).toBe(false);
    expect(selectClock("2026-12-24").today()).toBe("2026-12-24");
    expect(isIsoDate(selectClock("system").today())).toBe(true);
  });

  it("system clock uses the Swiss date, not UTC", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-30T23:30:00Z")); // 00:30 in Zürich
    try {
      expect(selectClock("system").today()).toBe("2026-12-01");
    } finally {
      vi.useRealTimers();
    }
  });
});
