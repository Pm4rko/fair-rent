"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { frame } from "@/components/layout";
import { Skeleton } from "@/components/Skeleton";
import { services } from "@/services";
import { contractInput } from "@/state/contract-file";
import { useFlow } from "@/state/FlowProvider";
import { PageTransition } from "@/components/motion/PageTransition";

/**
 * The check runs here, then the full result opens: the contract check is free, nothing to unlock (Mappe, Finanzierung).
 * Kept as its own page for the wait and for the answers that are not a result (not a lease, failed).
 */
function PruefungPage() {
  const { state, ready } = useFlow();
  const router = useRouter();
  const ref = state.contract.input;
  const input = contractInput(ref);
  const [failure, setFailure] = useState<{ for: typeof input; error: string; doc?: string } | null>(null);

  useEffect(() => {
    if (!input) return;
    let live = true;
    // Same request as the result page (the analyzer shares it), so the AI runs once.
    services.contractAnalyzer
      .precheck(input)
      .then(() => live && router.replace("/vertrag/ergebnis"))
      .catch((e: Error & { doc?: string }) => live && setFailure({ for: input, error: e.message, doc: e.doc }));
    return () => {
      live = false;
    };
  }, [input, router]);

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
  if (failure?.for === input)
    return (
      <div className={frame}>
        {failure.doc === "mietzinserhoehung" ? (
          <EmptyState title="Das ist eine Mietzinserhöhung" text={failure.error} href="/anfechtung/erhoehung" cta="Erhöhung prüfen" />
        ) : (
          <EmptyState title={failure.doc ? "Das ist kein Mietvertrag" : "Die Prüfung hat nicht geklappt"} text={failure.error} href="/vertrag" cta="Vertrag hochladen" />
        )}
      </div>
    );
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
}

export default function Route() {
  return (
    <PageTransition>
      <PruefungPage />
    </PageTransition>
  );
}
