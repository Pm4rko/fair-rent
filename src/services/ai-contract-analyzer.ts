import { asset } from "@/lib/preview";
import type { Analysis, ContractAnalyzer, ContractInput, Precheck } from "./types";

/** The sample contract users can open on /vertrag; «Mit Beispielvertrag testen» sends this very file to the AI. */
export const SAMPLE_PDF = "/beispielvertrag.pdf";
const SAMPLE_NAME = "Beispielvertrag_St-Gallen.pdf";
const SAMPLE_FRESH_MS = 10 * 60 * 1000;

/**
 * Real check: the files go to /api/vertrag/analyse (text read, personal data removed, checked by the AI against the
 * Mietrecht). One request per upload; precheck and analyze share it. The sample contract is checked the same way;
 * only if that fails (AI down, rate limit) the prepared sample result stands in, labelled as example.
 */
export class AiContractAnalyzer implements ContractAnalyzer {
  readonly isSimulated = false;
  private runs = new WeakMap<ContractInput, Promise<Analysis>>();
  private sampleRun: { at: number; p: Promise<Analysis> } | null = null;
  constructor(private readonly sample: ContractAnalyzer) {}

  private post(files: File[]): Promise<Analysis> {
    const body = new FormData();
    files.forEach((f) => body.append("files", f));
    return fetch("/api/vertrag/analyse", { method: "POST", body }).then(async (r) => {
      const json = await r.json().catch(() => ({ error: "Die Prüfung hat nicht geklappt." }));
      // `doc`: not a lease («mietzinserhoehung», «anderes»), the page then points to the right place.
      if (!r.ok) throw Object.assign(new Error(json.error ?? "Die Prüfung hat nicht geklappt."), { doc: json.doc as string | undefined });
      return json as Analysis;
    });
  }

  private run(i: ContractInput): Promise<Analysis> {
    if (i.kind === "sample") return this.runSample(i);
    let p = this.runs.get(i);
    if (!p) {
      p = this.post(i.files);
      p.catch(() => this.runs.delete(i)); // a failed run may be retried
      this.runs.set(i, p);
    }
    return p;
  }

  /** The sample input is one shared object, so its run is kept for a while (precheck → result → reload) and then redone. */
  private runSample(i: ContractInput): Promise<Analysis> {
    if (this.sampleRun && Date.now() - this.sampleRun.at < SAMPLE_FRESH_MS) return this.sampleRun.p;
    const p = fetch(asset(SAMPLE_PDF))
      .then((r) => {
        if (!r.ok) throw new Error("sample pdf missing");
        return r.blob();
      })
      .then((b) => this.post([new File([b], SAMPLE_NAME, { type: "application/pdf" })]))
      .catch(() => this.sample.analyze(i));
    this.sampleRun = { at: Date.now(), p };
    return p;
  }

  async precheck(i: ContractInput): Promise<Precheck> {
    const { source, fileName, totalClauses, counts } = await this.run(i);
    return { source, fileName, totalClauses, counts };
  }

  analyze(i: ContractInput): Promise<Analysis> {
    return this.run(i);
  }
}
