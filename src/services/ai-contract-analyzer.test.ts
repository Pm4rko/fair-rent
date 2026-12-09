import { afterEach, expect, it, vi } from "vitest";
import { AiContractAnalyzer } from "./ai-contract-analyzer";
import { DemoContractAnalyzer } from "./contract-analyzer";
import { sampleContract } from "./sample-contract";

const clock = { today: () => "2026-12-17", isSimulated: false };
const analyzed = { source: "analyzed", fileName: "Beispielvertrag_St-Gallen.pdf", totalClauses: 1, counts: { ok: 0, pruefen: 0, auffaellig: 1 }, clauses: [], deletesOn: "2026-12-17" };

// jsdom's Blob does not fit Node's Response, so the PDF download is a minimal stand-in.
const pdf = { ok: true, blob: async () => new Blob(["%PDF-1.7"], { type: "application/pdf" }) };

afterEach(() => vi.unstubAllGlobals());

it("sends the sample PDF itself to the AI", async () => {
  const fetch = vi.fn(async (url: string, init?: RequestInit) =>
    init?.method === "POST" ? Response.json(analyzed) : pdf,
  );
  vi.stubGlobal("fetch", fetch);
  const a = await new AiContractAnalyzer(new DemoContractAnalyzer(clock)).analyze({ kind: "sample" });
  expect(a.source).toBe("analyzed");
  expect(fetch.mock.calls[0][0]).toMatch(/\/beispielvertrag\.pdf$/);
  const sent = (fetch.mock.calls[1][1]?.body as FormData).get("files") as File;
  expect(sent.name).toBe("Beispielvertrag_St-Gallen.pdf");
});

it("falls back to the prepared sample result when the AI fails", async () => {
  vi.stubGlobal("fetch", vi.fn(async (_: string, init?: RequestInit) => (init?.method === "POST" ? Response.json({ error: "x" }, { status: 502 }) : pdf)));
  const a = await new AiContractAnalyzer(new DemoContractAnalyzer(clock)).analyze({ kind: "sample" });
  expect(a.source).toBe("sample");
  expect(a.clauses).toBe(sampleContract);
});
