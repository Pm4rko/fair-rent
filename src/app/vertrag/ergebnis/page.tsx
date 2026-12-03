"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ListRow } from "@/components/ui/ListRow";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/components/ui/cn";
import { EXPERT_ANSWER_TIME, useExpertDialog } from "@/components/shell/ExpertDialog";
import { ClauseDetail } from "@/components/contract/ClauseDetail";
import { AnimatePresence, m } from "motion/react";
import { ClauseList } from "@/components/contract/ClauseList";
import { LetterDialog } from "@/components/contract/LetterDialog";
import { EmptyState } from "@/components/EmptyState";
import { StepHeader } from "@/components/contract/StepHeader";
import { columns, frame } from "@/components/layout";
import { Skeleton } from "@/components/Skeleton";
import { formatDateCh } from "@/domain/date";
import { formatChfDash } from "@/domain/money";
import { services } from "@/services";
import { prices, type Analysis } from "@/services/types";
import { contractInput, setContractFile } from "@/state/contract-file";
import { useFlow } from "@/state/FlowProvider";
import { PageTransition } from "@/components/motion/PageTransition";

const link = "inline-flex min-h-11 items-center gap-2 font-semibold text-green-ink link-draw";

function ErgebnisPage() {
  const { state, dispatch, ready } = useFlow();
  const router = useRouter();
  const expert = useExpertDialog();
  const { paid, plan } = state.contract;
  const ref = state.contract.input;
  const input = contractInput(ref);
  const [result, setResult] = useState<{ for: typeof input; analysis: Analysis | null } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [expertRetry, setExpertRetry] = useState<"idle" | "busy" | "error">("idle");

  useEffect(() => {
    if (!input || !paid) return;
    let live = true;
    services.contractAnalyzer
      .analyze(input)
      .then((analysis) => live && setResult({ for: input, analysis }))
      .catch(() => live && setResult({ for: input, analysis: null }));
    return () => {
      live = false;
    };
  }, [input, paid]);

  // `deleting`: keep the skeleton until /vertrag has loaded instead of flashing «Noch kein Ergebnis».
  if (!ready || deleting) return <Skeleton />;
  if (!ref || !paid)
    return (
      <div className={frame}>
        <EmptyState title="Noch kein Ergebnis" text="Lade zuerst deinen Mietvertrag hoch. Nach dem Gratis-Vorabcheck kannst du die Details freischalten." href="/vertrag" cta="Vertrag hochladen" />
      </div>
    );
  if (!input)
    return (
      <div className={frame}>
        <EmptyState title="Bitte lade deinen Vertrag nochmals hoch" text="Nach dem Neuladen der Seite ist deine Datei nicht mehr verfügbar." href="/vertrag" cta="Vertrag hochladen" />
      </div>
    );
  if (result?.for !== input) return <Skeleton />;
  if (!result.analysis)
    return <div className={frame}>
        <EmptyState title="Die Analyse hat nicht geklappt" text="Bitte lade deinen Vertrag nochmals hoch." href="/vertrag" cta="Vertrag hochladen" />
      </div>;

  const a = result.analysis;
  // The demo analyzer returns the sample for any upload: label it and make no claims about the user's file.
  const sampleForFile = a.source === "sample" && input.kind === "file";
  const flagged = a.clauses.filter((c) => c.status !== "ok");
  const selected =
    flagged.find((c) => c.id === selectedId) ?? flagged.find((c) => c.status === "auffaellig") ?? flagged[0];

  function select(id: string) {
    setSelectedId(id);
    // One column below 1024 px: the detail sits above the list, so bring it into view.
    if (!window.matchMedia("(min-width: 1024px)").matches) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      detailRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    }
  }

  async function requestExpert() {
    if (expertRetry === "busy") return;
    setExpertRetry("busy");
    try {
      const r = await services.expertReview.request({ topic: "vertrag" });
      dispatch({ type: "expertRequested", answerBy: r.answerBy });
      setExpertRetry("idle");
    } catch {
      setExpertRetry("error");
    }
  }

  function deleteNow() {
    setDeleting(true);
    setContractFile(null);
    dispatch({ type: "clearContract" });
    router.push("/vertrag", { transitionTypes: ["nav-back"] });
  }

  return (
    <div className={frame}>
      <StepHeader back="/vertrag" step={3} />
      <div className="mt-6 flex flex-col gap-3 lg:mt-8 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-5">
        <h1 className="t-h1">Wir haben {a.totalClauses} Klauseln geprüft</h1>
        <div className="flex flex-wrap gap-2">
          <Badge tone="bad">{a.counts.auffaellig} auffällig</Badge>
          <Badge tone="warn">{a.counts.pruefen} prüfen</Badge>
          <Badge tone="ok">{a.counts.ok} unauffällig</Badge>
        </div>
      </div>

      {sampleForFile && (
        <div className="mt-5 max-w-[776px] lg:mt-6">
          <Notice tone="demo">Beispielergebnis – deine Datei wurde im Testmodus nicht ausgewertet.</Notice>
        </div>
      )}

      <div className={cn(columns, "mt-6 lg:mt-9")}>
        {/* Below 1024 px both columns dissolve (`contents`) so `order` can put the detail first. */}
        <div className="flex flex-col gap-6 max-lg:contents">
          <section aria-labelledby="clauses-title" className="flex flex-col gap-4 max-lg:order-3 lg:rounded-card lg:bg-surface lg:p-7">
            <h2 id="clauses-title" className="t-h2 lg:hidden">
              Weitere Klauseln
            </h2>
            <p className="t-meta max-lg:hidden">{a.fileName}</p>
            <ClauseList clauses={a.clauses} selectedId={selected?.id ?? null} onSelect={select} />
          </section>

          <Card className="flex flex-col gap-3 max-lg:order-4 lg:flex-row lg:items-center lg:gap-4 lg:px-6 lg:py-4">
            <Lock size={20} className="shrink-0 text-ok max-lg:hidden" aria-hidden />
            <div className="flex-1">
              <p className="flex items-center gap-2 text-[15px]/5 font-semibold text-ink">
                <Lock size={18} className="shrink-0 text-ok lg:hidden" aria-hidden />
                {services.contractAnalyzer.isSimulated
                  ? "Im Testmodus bleibt deine Datei auf deinem Gerät – sie wird weder hochgeladen noch gespeichert."
                  : `Gespeichert in der Schweiz · wird am ${formatDateCh(a.deletesOn)} automatisch gelöscht`}
              </p>
              {!services.contractAnalyzer.isSimulated && (
                <p className="t-body-s mt-0.5 text-ink-2">Namen und Adressen wurden vor der Analyse geschwärzt.</p>
              )}
            </div>
            <button type="button" onClick={deleteNow} className={cn(link, "t-body-s self-start lg:self-center")}>
              <Trash2 size={18} aria-hidden />
              <span className="ld">Jetzt löschen</span>
            </button>
          </Card>
        </div>

        <div className="flex flex-col gap-5 max-lg:contents lg:sticky lg:top-24">
          {selected && (
            <div ref={detailRef} className="scroll-mt-20 max-lg:order-1">
              <Card className="max-lg:border-[1.5px] max-lg:border-forest">
                {/* Switching clauses crossfades the detail with a small rise instead of a hard swap. */}
                <AnimatePresence mode="wait" initial={false}>
                  <m.div key={selected.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
                    <ClauseDetail clause={selected} source={a.source} onLetter={() => setLetterOpen(true)} />
                  </m.div>
                </AnimatePresence>
              </Card>
            </div>
          )}
          <div className="max-lg:order-2">
            {plan === "details-expert" ? (
              state.contract.expertAnswerBy ? (
                <div className="flex flex-col gap-3">
                  <ListRow icon={Users} title="Fachperson ist angefragt" subtitle={`Antwort bis ${formatDateCh(state.contract.expertAnswerBy)}`} />
                  {services.expertReview.isSimulated && <Notice tone="demo">Testmodus – es wird nichts gesendet.</Notice>}
                </div>
              ) : (
                <div aria-live="polite" className="flex flex-col gap-3">
                  <ListRow
                    icon={Users}
                    title="Fachperson nochmals anfragen"
                    subtitle={expertRetry === "busy" ? "Wird gesendet …" : "Die Anfrage ist noch nicht angekommen – bereits bezahlt"}
                    onClick={requestExpert}
                  />
                  {expertRetry === "error" && (
                    <p role="alert" className="t-body-s text-bad">
                      Die Anfrage konnte nicht gesendet werden. Bitte versuche es nochmals.
                    </p>
                  )}
                </div>
              )
            ) : (
              <ListRow
                icon={Users}
                title="Von Fachperson bestätigen lassen"
                subtitle={`+ ${formatChfDash(prices.expertAddon)} · ${EXPERT_ANSWER_TIME}`}
                onClick={() => expert.open("vertrag")}
              />
            )}
          </div>
          <Link href="/naechste-schritte" className={cn(link, "self-start max-lg:order-5")}>
            <ArrowRight size={18} aria-hidden />
            <span className="ld">Alle nächsten Schritte ansehen</span>
          </Link>
        </div>
      </div>

      {selected?.letter && (
        <LetterDialog text={selected.letter} open={letterOpen} onClose={() => setLetterOpen(false)} />
      )}
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <ErgebnisPage />
    </PageTransition>
  );
}
