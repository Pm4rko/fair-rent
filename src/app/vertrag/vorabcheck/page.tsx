"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Lock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { Notice } from "@/components/ui/Notice";
import { Option } from "@/components/ui/Option";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/EmptyState";
import { EXPERT_ANSWER_TIME } from "@/components/shell/ExpertDialog";
import { StepHeader } from "@/components/contract/StepHeader";
import { columns, frame } from "@/components/layout";
import { Skeleton } from "@/components/Skeleton";
import { checkoutTotal, paymentMethodLabel } from "@/components/contract/checkout";
import { formatChfDash } from "@/domain/money";
import { services } from "@/services";
import { prices, type PaymentMethod, type Plan, type Precheck } from "@/services/types";
import { contractInput } from "@/state/contract-file";
import { useFlow } from "@/state/FlowProvider";
import { PageTransition } from "@/components/motion/PageTransition";

const plans: { value: Plan; title: string; description: string }[] = [
  { value: "details", title: "Details freischalten", description: "Erklärung in einfacher Sprache, Gesetzesartikel und Musterbrief." },
  {
    value: "details-expert",
    title: "Details + Bestätigung durch Fachperson",
    description: `Eine Mietrechts-Fachperson prüft die Einschätzung. ${EXPERT_ANSWER_TIME}.`,
  },
];
const methods: PaymentMethod[] = ["twint", "card", "postfinance", "invoice"];
const barWidths = ["w-2/5", "w-1/3", "w-[45%]"];

function VorabcheckPage() {
  const { state, dispatch, ready } = useFlow();
  const router = useRouter();
  const ref = state.contract.input;
  const input = contractInput(ref);
  const [result, setResult] = useState<{ for: typeof input; precheck: Precheck | null; error?: string; doc?: string } | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    if (!input) return;
    let live = true;
    services.contractAnalyzer
      .precheck(input)
      .then((precheck) => live && setResult({ for: input, precheck }))
      .catch((e: Error & { doc?: string }) => live && setResult({ for: input, precheck: null, error: e.message, doc: e.doc }));
    return () => {
      live = false;
    };
  }, [input]);

  if (!ready) return <Skeleton />;
  if (!ref)
    return (
      <div className={frame}>
        <EmptyState title="Noch kein Vertrag hochgeladen" text="Lade zuerst deinen Mietvertrag hoch oder teste FairRent mit dem Beispielvertrag." href="/vertrag" cta="Vertrag hochladen" />
      </div>
    );
  if (!input)
    return (
      <div className={frame}>
        <EmptyState title="Bitte lade deinen Vertrag nochmals hoch" text="Nach dem Neuladen der Seite ist deine Datei nicht mehr verfügbar." href="/vertrag" cta="Vertrag hochladen" />
      </div>
    );
  if (result?.for !== input)
    return input.kind === "file" && !services.contractAnalyzer.isSimulated ? (
      <div className={frame}>
        <div role="status" className="mx-auto mt-16 flex max-w-[44ch] flex-col items-center gap-4 text-center">
          <span className="size-10 animate-spin rounded-full border-4 border-green-soft border-t-green-ink motion-reduce:animate-none" aria-hidden />
          <p className="t-h3">Wir prüfen deinen Vertrag</p>
          <p className="text-ink-2">Text lesen, Namen und Adressen schwärzen, jede Klausel mit dem Mietrecht vergleichen. Das dauert etwa eine Minute.</p>
        </div>
      </div>
    ) : (
      <Skeleton />
    );
  if (!result.precheck)
    return (
      <div className={frame}>
        {result.doc === "mietzinserhoehung" ? (
          <EmptyState title="Das ist eine Mietzinserhöhung" text={result.error!} href="/anfechtung/erhoehung" cta="Erhöhung prüfen" />
        ) : (
          <EmptyState title={result.doc ? "Das ist kein Mietvertrag" : "Der Vorabcheck hat nicht geklappt"} text={result.error ?? "Bitte lade deinen Vertrag nochmals hoch."} href="/vertrag" cta="Vertrag hochladen" />
        )}
      </div>
    );

  const pre = result.precheck;
  const { plan, method, paid } = state.contract;
  const flagged = pre.counts.auffaellig + pre.counts.pruefen;
  const total = checkoutTotal(plan);
  const rows = [
    ...Array<"bad">(pre.counts.auffaellig).fill("bad"),
    ...Array<"warn">(pre.counts.pruefen).fill("warn"),
  ];

  async function pay() {
    setPaying(true);
    setPayError(null);
    try {
      const res = await services.payment.pay({ plan, method, amountChf: total });
      if (res.status === "redirect") return window.location.assign(res.url);
      if (res.status === "paid") {
        dispatch({ type: "paid" });
        // The add-on was paid for, so it is ordered here and not in a page effect; on failure Ergebnis offers a retry.
        if (plan === "details-expert") {
          try {
            const r = await services.expertReview.request({ topic: "vertrag" });
            dispatch({ type: "expertRequested", answerBy: r.answerBy });
          } catch {}
        }
        router.push("/vertrag/ergebnis", { transitionTypes: ["nav-forward"] });
        return;
      }
      setPayError(res.error);
    } catch {
      setPayError("Die Zahlung hat nicht geklappt. Bitte versuche es nochmals.");
    }
    setPaying(false);
  }

  return (
    <div className={frame}>
      <StepHeader back="/vertrag" step={2} />
      <h1 className="t-h1 mt-6 lg:mt-8">
        {flagged === 0
          ? "Keine auffälligen Klauseln"
          : `${flagged} ${flagged === 1 ? "Klausel solltest" : "Klauseln solltest"} du ansehen`}
      </h1>
      <p className="mt-2 max-w-[800px] text-base/6 text-ink-2 lg:mt-3 lg:text-lg/7">
        {flagged === 0
          ? "Der Vorabcheck hat nichts Auffälliges gefunden. Du zahlst nichts."
          : "Der Vorabcheck ist gratis. Welche Klauseln es sind und was du tun kannst, siehst du nach dem Freischalten."}
      </p>

      <div className={cn(columns, "mt-6 lg:mt-9")}>
        <div className="flex flex-col gap-6 lg:gap-8">
          {pre.source === "sample" && input.kind === "file" && (
            <Notice tone="demo">Beispielergebnis – deine Datei wurde im Testmodus nicht ausgewertet.</Notice>
          )}

          <Card>
            <div className="flex items-start gap-4">
              <IconTile icon={FileText} />
              <div className="min-w-0 flex-1">
                <p className="text-base/6 font-semibold break-words text-ink lg:text-[17px]">{pre.fileName}</p>
                <p className="t-body-s text-ink-2">
                  {pre.totalClauses} Klauseln geprüft{input.kind === "sample" && " · Demo-Datei"}
                </p>
              </div>
              <div className="max-lg:hidden">
                <Badge tone="ok">Vorabcheck fertig</Badge>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="bad">{pre.counts.auffaellig} auffällig</Badge>
              <Badge tone="warn">{pre.counts.pruefen} prüfen</Badge>
              <Badge tone="ok">{pre.counts.ok} unauffällig</Badge>
            </div>
            {rows.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2">
                {rows.map((tone, i) => (
                  <li key={i} className="flex h-12 items-center gap-3 rounded-[12px] bg-surface px-4 lg:h-[52px]">
                    <span className={cn("size-2.5 shrink-0 rounded-full", tone === "bad" ? "bg-bad" : "bg-yellow")} aria-hidden />
                    <span className={cn("h-2.5 rounded-full bg-line-strong", barWidths[i % barWidths.length])} aria-hidden />
                    <span className="sr-only">{tone === "bad" ? "Auffällige" : "Zu prüfende"} Klausel, gesperrt</span>
                    <Lock size={18} className="ml-auto shrink-0 text-ink-2" aria-hidden />
                  </li>
                ))}
              </ul>
            )}
            <p className="t-body-s mt-4 text-ink-2">Ist alles unauffällig, zahlst du nichts.</p>
          </Card>

          {flagged > 0 && !paid && (
            <>
              <fieldset className="flex flex-col gap-3">
                <legend className="t-h3 mb-4">Wie möchtest du weiter?</legend>
                {plans.map((p) => (
                  <Option
                    key={p.value}
                    name="plan"
                    value={p.value}
                    checked={plan === p.value}
                    onChange={() => dispatch({ type: "setPlan", plan: p.value })}
                    title={p.title}
                    description={p.description}
                    price={formatChfDash(checkoutTotal(p.value))}
                  />
                ))}
              </fieldset>
              <fieldset className="flex flex-col gap-3">
                <legend className="t-h3 mb-4">Bezahlen mit</legend>
                {methods.map((m) => (
                  <Option
                    key={m}
                    name="method"
                    value={m}
                    checked={method === m}
                    onChange={() => dispatch({ type: "setMethod", method: m })}
                    {...paymentMethodLabel(m)}
                  />
                ))}
              </fieldset>
            </>
          )}
        </div>

        {flagged > 0 && (
          <aside className="lg:sticky lg:top-24">
            <Card>
              <h2 className="t-h3 max-lg:sr-only">Zusammenfassung</h2>
              {paid ? (
                <div className="flex flex-col gap-4 lg:mt-4">
                  <Notice tone="erfolg">Bereits bezahlt – deine Details sind freigeschaltet.</Notice>
                  <Button variant="primary" arrow href="/vertrag/ergebnis" transitionTypes={["nav-forward"]} className="w-full">
                    Details ansehen
                  </Button>
                </div>
              ) : (
                <>
                  <dl className="t-body-s rounded-[14px] border border-line lg:mt-4">
                    <div className="flex justify-between gap-4 border-b border-line px-4 py-3.5">
                      <dt>Details freischalten ({flagged} {flagged === 1 ? "Fund" : "Funde"})</dt>
                      <dd className="t-num-m">{formatChfDash(prices.details)}</dd>
                    </div>
                    {plan === "details-expert" && (
                      <div className="flex justify-between gap-4 border-b border-line px-4 py-3.5">
                        <dt>Bestätigung durch Fachperson</dt>
                        <dd className="t-num-m">{formatChfDash(prices.expertAddon)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4 border-b border-line px-4 py-3.5">
                      <dt>Gratis-Vorabcheck</dt>
                      <dd className="t-num-m">{formatChfDash(prices.vorabcheck)}</dd>
                    </div>
                    <div className="flex justify-between gap-4 px-4 py-4 text-base/6 font-semibold text-ink">
                      <dt>Total inkl. MWST</dt>
                      <dd>{formatChfDash(total)}</dd>
                    </div>
                  </dl>
                  <Button variant="primary" arrow={!paying} disabled={paying} onClick={pay} className="mt-4 w-full">
                    {paying ? (
                      "Zahlung läuft …"
                    ) : (
                      <span>
                        {formatChfDash(total)} bezahlen &amp; <span className="max-lg:hidden">Details </span>ansehen
                      </span>
                    )}
                  </Button>
                  {payError && (
                    <p role="alert" className="t-body-s mt-3 text-bad">
                      {payError}
                    </p>
                  )}
                  {services.payment.isSimulated && (
                    <div className="mt-4">
                      <Notice tone="demo" title="Testmodus – es wird nichts belastet">
                        Wir möchten im Test nur wissen, ob du hier bezahlen würdest.
                      </Notice>
                    </div>
                  )}
                  {!services.payment.isSimulated && (
                    <p className="t-body-s mt-4 flex items-center gap-2 text-ink-2">
                      <Lock size={16} className="shrink-0 text-ok" aria-hidden />
                      Sichere Zahlung
                    </p>
                  )}
                </>
              )}
            </Card>
          </aside>
        )}
      </div>
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <VorabcheckPage />
    </PageTransition>
  );
}
