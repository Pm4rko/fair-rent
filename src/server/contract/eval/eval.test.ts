// @vitest-environment node
import { appendFileSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ClauseStatus } from "@/domain/contract/types";
import type { ModelKey } from "../ai";
import { checkContract, reviewText } from "../check";
import { CASES } from "./cases";

// Only `npm run eval`: it calls the real model (CLOUDFLARE_* from .env.local), costs Neurons and takes minutes.
const on = process.env.npm_lifecycle_event === "eval";
if (on)
  try {
    process.loadEnvFile(".env.local");
  } catch {}
const RUNS = 3;
const model: ModelKey = process.env.AI_MODEL === "mistral" ? "mistral" : "gemma";

async function run(c: (typeof CASES)[number]): Promise<Map<string, ClauseStatus>> {
  let clauses;
  if (c.images) clauses = (await checkContract({ kind: "images", data: c.images.map((p) => ({ bytes: new Uint8Array(readFileSync(p)), mime: p.endsWith(".png") ? "image/png" : "image/jpeg" })) }, model)).clauses;
  else if (c.file!.endsWith(".pdf")) clauses = (await checkContract({ kind: "pdf", data: new Uint8Array(readFileSync(c.file!)) }, model)).clauses;
  else clauses = (await reviewText(readFileSync(c.file!, "utf8"), model)).clauses;
  return new Map(clauses.map((k) => [k.paragraph, k.status]));
}

describe.skipIf(!on)("KI-Testsatz", () => {
  it("measures hits, false alarms and stability", { timeout: 60 * 60_000 }, async () => {
    const rows: string[] = [];
    for (const c of CASES) {
      const runs = await Promise.all(Array.from({ length: RUNS }, () => run(c)));
      const want = Object.entries(c.expect);
      const traps = want.filter(([, s]) => s === "auffaellig");
      const avg = (f: (r: Map<string, ClauseStatus>) => number) => (runs.reduce((n, r) => n + f(r), 0) / RUNS).toFixed(1);
      const found = avg((r) => traps.filter(([p]) => r.get(p) === "auffaellig").length);
      const falseAlarms = avg((r) => [...r].filter(([p, s]) => s === "auffaellig" && c.expect[p] !== "auffaellig").length);
      const right = avg((r) => want.filter(([p, s]) => r.get(p) === s).length);
      const paras = [...new Set(runs.flatMap((r) => [...r.keys()]))];
      const stable = paras.filter((p) => new Set(runs.map((r) => r.get(p))).size === 1).length;
      const wrong = want.filter(([p, s]) => runs.some((r) => r.get(p) !== s)).map(([p, s]) => `${p} (soll ${s}: ${runs.map((r) => r.get(p) ?? "fehlt").join("/")})`);
      rows.push(`| ${c.name} | ${found} von ${traps.length} | ${falseAlarms} | ${right} von ${want.length} | ${stable} von ${paras.length} | ${wrong.join(", ") || "–"} |`);
    }
    const table = [
      `\n## ${new Date().toISOString().slice(0, 16).replace("T", " ")}, ${model}${process.env.AI_THINK === "1" ? ", mit Nachdenken" : ""}, ${RUNS} Läufe`,
      "| Vertrag | Fehler gefunden (Schnitt) | falsche «auffällig» (Schnitt) | richtig (Schnitt) | stabil über alle Läufe | Abweichungen |",
      "| --- | --- | --- | --- | --- | --- |",
      ...rows,
    ].join("\n");
    console.log(table);
    appendFileSync("docs/ki-testsatz.md", `${table}\n`);
    expect(rows).toHaveLength(CASES.length);
  });
});
