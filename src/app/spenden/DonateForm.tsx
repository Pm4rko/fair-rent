"use client";

import { useState } from "react";
import { HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Option } from "@/components/ui/Option";
import { paymentMethodLabel } from "@/components/contract/checkout";
import { formatChfDash, parseChf } from "@/domain/money";
import { services } from "@/services";
import type { PaymentMethod } from "@/services/types";

const AMOUNTS = [5, 10, 20, 50];
const MAX_DONATION = 1000; // above this, a bank transfer is the better way; also guards typos
const methods: PaymentMethod[] = ["twint", "card", "postfinance", "invoice"];

/** A donation: a suggested or own amount, a payment method, then a thank-you. Nothing is unlocked by it. */
export function DonateForm() {
  const [choice, setChoice] = useState<number | "own">(10);
  const [own, setOwn] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("twint");
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "error">("idle");
  const ownAmount = parseChf(own);
  const amount = choice === "own" ? ownAmount : choice;
  const ownError = choice === "own" && own.trim() !== "" && !(ownAmount !== null && ownAmount >= 1 && ownAmount <= MAX_DONATION)
    ? `Bitte gib einen Betrag zwischen CHF 1 und ${formatChfDash(MAX_DONATION)} an.`
    : undefined;
  const valid = amount !== null && amount >= 1 && amount <= MAX_DONATION;

  async function donate() {
    if (!valid) return;
    setStatus("busy");
    try {
      const r = await services.payment.pay({ product: "spende", method, amountChf: amount });
      if (r.status === "redirect") return window.location.assign(r.url);
      setStatus(r.status === "paid" ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done")
    return (
      <Notice tone="erfolg" title="Danke für deine Spende!">
        Du hilfst, dass FairRent für alle gratis bleibt.
      </Notice>
    );

  return (
    <Card as="section" aria-labelledby="betrag-title" className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-3">
        <legend id="betrag-title" className="t-h3 mb-4">
          Betrag
        </legend>
        <div className="flex flex-wrap gap-2">
          {AMOUNTS.map((a) => (
            <Chip key={a} selected={choice === a} onClick={() => setChoice(a)}>
              {formatChfDash(a)}
            </Chip>
          ))}
          <Chip selected={choice === "own"} onClick={() => setChoice("own")}>
            Anderer Betrag
          </Chip>
        </div>
        {choice === "own" && (
          <Field label="Dein Betrag in CHF" inputMode="decimal" placeholder="z. B. 15" value={own} onChange={(e) => setOwn(e.target.value)} error={ownError} />
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="t-h3 mb-4">Bezahlen mit</legend>
        {methods.map((m) => (
          <Option key={m} name="method" value={m} checked={method === m} onChange={() => setMethod(m)} {...paymentMethodLabel(m)} />
        ))}
      </fieldset>

      {services.payment.isSimulated && <Notice tone="demo">Testmodus – es wird nichts belastet.</Notice>}
      <Button variant="primary" disabled={!valid || status === "busy"} onClick={donate} className="w-full">
        <HeartHandshake size={18} aria-hidden />
        {status === "busy" ? "Wird bezahlt …" : valid ? `${formatChfDash(amount)} spenden` : "Spenden"}
      </Button>
      {status === "error" && (
        <p role="alert" className="t-body-s text-bad">
          Die Zahlung hat nicht geklappt. Bitte versuche es nochmals.
        </p>
      )}
    </Card>
  );
}
