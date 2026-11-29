import type { PaymentProvider } from "./types";

export class DemoPayment implements PaymentProvider {
  readonly isSimulated = true;
  async pay(): Promise<{ status: "paid" }> {
    return { status: "paid" };
  }
}
