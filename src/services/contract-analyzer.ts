import { addDays } from "@/domain/date";
import type { Analysis, Clock, ContractAnalyzer, ContractInput, Precheck } from "./types";
import { sampleContract } from "./sample-contract";

// Demo: always analyzes the bundled sample contract, regardless of the input; the file bytes are never read.
export class DemoContractAnalyzer implements ContractAnalyzer {
  readonly isSimulated = true;
  constructor(private readonly clock: Clock) {}

  async precheck(i: ContractInput): Promise<Precheck> {
    const counts = { ok: 0, pruefen: 0, auffaellig: 0 };
    for (const c of sampleContract) counts[c.status]++;
    return {
      source: "sample",
      fileName: i.kind === "file" ? i.files[0].name : "Mietvertrag_Beispiel.pdf",
      totalClauses: sampleContract.length,
      counts,
    };
  }

  async analyze(i: ContractInput): Promise<Analysis> {
    return { ...(await this.precheck(i)), clauses: sampleContract, deletesOn: addDays(this.clock.today(), 30) };
  }
}
