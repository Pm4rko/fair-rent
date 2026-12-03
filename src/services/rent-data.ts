import { compareAllCantons, type CantonComparison, type Refine } from "@/domain/rent/compare";
import { BFS_SOURCE } from "@/domain/rent/bfs";
import type { RentDataSource } from "./types";

/** Official BFS averages (Strukturerhebung 2024) by canton and rooms: real data, no simulation. */
export class BfsRentData implements RentDataSource {
  readonly isSimulated = false;
  compare(netRent: number, rooms: number, refine?: Refine): CantonComparison[] {
    return compareAllCantons(netRent, rooms, refine);
  }
  describe(): string {
    return BFS_SOURCE;
  }
}
