import type { Analysis, ContractAnalyzer, ContractInput, Precheck } from "./types";

/**
 * Real check: the files go to /api/vertrag/analyse (text read, personal data removed, checked by the AI against the
 * Mietrecht). One request per upload; precheck and analyze share it. The sample contract stays the demo's.
 */
export class AiContractAnalyzer implements ContractAnalyzer {
  readonly isSimulated = false;
  private runs = new WeakMap<ContractInput, Promise<Analysis>>();
  constructor(private readonly sample: ContractAnalyzer) {}

  private run(i: Extract<ContractInput, { kind: "file" }>): Promise<Analysis> {
    let p = this.runs.get(i);
    if (!p) {
      const body = new FormData();
      i.files.forEach((f) => body.append("files", f));
      p = fetch("/api/vertrag/analyse", { method: "POST", body }).then(async (r) => {
        const json = await r.json().catch(() => ({ error: "Die Prüfung hat nicht geklappt." }));
        // `doc`: not a lease («mietzinserhoehung», «anderes»), the page then points to the right place.
        if (!r.ok) throw Object.assign(new Error(json.error ?? "Die Prüfung hat nicht geklappt."), { doc: json.doc as string | undefined });
        return json as Analysis;
      });
      p.catch(() => this.runs.delete(i)); // a failed run may be retried
      this.runs.set(i, p);
    }
    return p;
  }

  async precheck(i: ContractInput): Promise<Precheck> {
    if (i.kind === "sample") return this.sample.precheck(i);
    const { source, fileName, totalClauses, counts } = await this.run(i);
    return { source, fileName, totalClauses, counts };
  }

  analyze(i: ContractInput): Promise<Analysis> {
    return i.kind === "sample" ? this.sample.analyze(i) : this.run(i);
  }
}
