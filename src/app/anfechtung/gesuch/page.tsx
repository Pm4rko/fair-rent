"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { Page, PageTop } from "@/components/challenge/PageTop";
import { Skeleton } from "@/components/Skeleton";
import { columns } from "@/components/layout";
import { PetitionPreview } from "@/components/challenge/PetitionPreview";
import { useChallenge } from "@/components/challenge/useChallenge";
import { hasAddress, isZurich } from "@/state/flow";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { Option } from "@/components/ui/Option";
import { paymentMethodLabel } from "@/components/contract/checkout";
import { formatChfDash } from "@/domain/money";
import { services } from "@/services";
import { prices, REDUCED_FOR, type PaymentMethod } from "@/services/types";
import { PageTransition } from "@/components/motion/PageTransition";

const top = { back: "/anfechtung", step: 2, title: "Dein Gesuch an die Schlichtungsbehörde" };
const methods: PaymentMethod[] = ["twint", "card", "postfinance", "invoice"];

function GesuchPage() {
  const { ready, state, dispatch, rent, today, canPrepare } = useChallenge();
  const router = useRouter();
  const [pay, setPay] = useState<"idle" | "busy" | "error">("idle");
  const [method, setMethod] = useState<PaymentMethod>("twint");
  const [reduced, setReduced] = useState(false);
  if (!ready)
    return (
      <Skeleton />
    );
  // The petition states that the 30-day deadline is met, so it is only offered while the deadline runs.
  if (!rent?.handover || !hasAddress(rent) || !canPrepare)
    return (
      <Page>
        <PageTop {...top} />
        <EmptyState
          level="h2"
          title="Zuerst die Voraussetzungen prüfen"
          text="Für das Gesuch brauchen wir Mietbeginn, Nettomiete und die Adresse der Wohnung, und die Frist darf noch nicht abgelaufen sein."
          href="/anfechtung"
          cta="Zur Prüfung"
        />
      </Page>
    );

  const begleitung = state.challenge.filing === "begleitung";
  const paid = state.challenge.begleitungPaid;
  const price = reduced ? prices.begleitungReduced : prices.begleitung;
  const setFiling = (filing: "self" | "begleitung") => dispatch({ type: "setFiling", filing });
  function download() {
    window.print();
    router.push("/anfechtung/bereit", { transitionTypes: ["nav-forward"] });
  }
  // Begleitung: FairRent files the petition, so nothing is printed; payment must succeed first.
  async function payBegleitung() {
    setPay("busy");
    try {
      const r = await services.payment.pay({ product: "begleitung", method, amountChf: price });
      if (r.status === "redirect") return window.location.assign(r.url);
      if (r.status !== "paid") return setPay("error");
      dispatch({ type: "begleitungPaid" });
      router.push("/anfechtung/bereit", { transitionTypes: ["nav-forward"] });
    } catch {
      setPay("error");
    }
  }

  return (
    <Page>
      <PageTop
        {...top}
        lead="Vorausgefüllt mit deinen Angaben. Du bist Gesuchsteller:in – ergänze Name und Adresse und unterschreibe."
      />
      <div className={columns}>
        <div className="flex flex-col gap-6">
          <PetitionPreview rent={{ ...rent, handover: rent.handover }} previousRent={state.previousRent} hardship={state.hardship} today={today} />
          <Notice tone="info">
            Viele Schlichtungsbehörden haben ein eigenes Formular. Du kannst die Angaben aus diesem Gesuch dort übernehmen –
            der Inhalt bleibt gleich.
            {!isZurich(rent) && " Bitte prüfe, welche Schlichtungsbehörde für deinen Ort zuständig ist."}
          </Notice>
        </div>

        <aside className="flex flex-col gap-6">
          <Card as="section" className="flex flex-col gap-4">
            <fieldset className="flex flex-col gap-3">
              <legend className="t-h3 mb-4">So möchtest du einreichen</legend>
              <Option
                name="filing"
                value="self"
                checked={!begleitung}
                onChange={() => setFiling("self")}
                title="Selbst einreichen"
                description="PDF herunterladen, unterschreiben und per Einschreiben senden."
                price="Gratis"
              />
              <Option
                name="filing"
                value="begleitung"
                checked={begleitung}
                onChange={() => setFiling("begleitung")}
                title="FairRent reicht ein & begleitet"
                description={`Versand per Einschreiben an die Schlichtungsbehörde, Fristen im Blick. Reduziert ${formatChfDash(prices.begleitungReduced)}.`}
                price={formatChfDash(prices.begleitung)}
              />
            </fieldset>
            {begleitung && !paid && (
              <fieldset className="flex flex-col gap-3">
                <legend className="t-h3 mb-4">Bezahlen mit</legend>
                {methods.map((m) => (
                  <Option key={m} name="method" value={m} checked={method === m} onChange={() => setMethod(m)} {...paymentMethodLabel(m)} />
                ))}
              </fieldset>
            )}
            {begleitung && !paid && (
              <label className="flex min-h-11 items-start gap-3">
                <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--ink)]" />
                <span className="t-body-s text-ink-2">
                  <span className="block font-semibold text-ink">Reduzierter Preis ({formatChfDash(prices.begleitungReduced)})</span>
                  Für {REDUCED_FOR}. Ohne Nachweis, wir vertrauen dir.
                </span>
              </label>
            )}
            <dl className="divide-y divide-line rounded-[16px] border border-line">
              <div className="flex justify-between gap-4 px-4 py-3.5">
                <dt className="t-body-s text-ink-2">Schlichtungsverfahren</dt>
                <dd className="t-num-m">{formatChfDash(0)}</dd>
              </div>
              {begleitung && (
                <div className="flex justify-between gap-4 px-4 py-3.5">
                  <dt className="t-body-s text-ink-2">Begleitung FairRent</dt>
                  <dd className="t-num-m">{formatChfDash(price)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 px-4 py-3.5 text-base/6 font-semibold">
                <dt>Total</dt>
                <dd>{formatChfDash(begleitung ? price : 0)}</dd>
              </div>
            </dl>
            {begleitung && !paid && services.payment.isSimulated && <Notice tone="demo">Testmodus – es wird nichts belastet.</Notice>}
            {begleitung && paid ? (
              <>
                <Notice tone="erfolg">Begleitung bezahlt – wir übernehmen den Versand.</Notice>
                <Button variant="primary" arrow href="/anfechtung/bereit" transitionTypes={["nav-forward"]} className="w-full">
                  Weiter
                </Button>
              </>
            ) : begleitung ? (
              <>
                <Button variant="primary" arrow={pay !== "busy"} disabled={pay === "busy"} onClick={payBegleitung} className="w-full">
                  {pay === "busy" ? "Wird bezahlt …" : `Mit Begleitung einreichen – ${formatChfDash(price)}`}
                </Button>
                {pay === "error" && (
                  <p role="alert" className="t-body-s text-bad">
                    Die Zahlung hat nicht geklappt. Bitte versuche es nochmals.
                  </p>
                )}
              </>
            ) : (
              <Button variant="primary" arrow onClick={download} className="w-full">
                Gesuch als PDF herunterladen
              </Button>
            )}
          </Card>
        </aside>
      </div>
    </Page>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <GesuchPage />
    </PageTransition>
  );
}
