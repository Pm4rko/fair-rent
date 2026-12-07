import type { PaymentMethod } from "@/services/types";

const methods: Record<PaymentMethod, { title: string; description: string }> = {
  twint: { title: "TWINT", description: "Du bestätigst die Zahlung in der TWINT-App." },
  card: { title: "Kredit- oder Debitkarte", description: "Visa, Mastercard – Kartennummer eingeben." },
  postfinance: { title: "PostFinance", description: "Mit PostFinance Card oder E-Finance." },
  invoice: { title: "Rechnung", description: "QR-Rechnung per E-Mail, zahlbar innert 30 Tagen." },
};

export const paymentMethodLabel = (m: PaymentMethod) => methods[m];
