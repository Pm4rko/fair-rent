import { findComparables } from "@/domain/rent/demo-listings";
import type { RentDataSource } from "./types";

export class DemoRentData implements RentDataSource {
  readonly isSimulated = true;
  async comparables(q: { plz: string; rooms: number }): Promise<number[]> {
    return findComparables(q.plz, q.rooms);
  }
  describe(): string {
    return "Beispieldaten";
  }
}
