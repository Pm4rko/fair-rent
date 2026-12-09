"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FileQuestion, FileWarning } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { StepHeader } from "@/components/contract/StepHeader";
import { Button } from "@/components/ui/Button";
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
  const [attempt, setAttempt] = useState(0); // «Nochmals versuchen» runs the check again with the same file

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
  }, [input, router, attempt]);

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
  if (failure?.for === input) {
    const upload = (
      <Button variant={failure.doc === "anderes" ? "primary" : "secondary"} arrow={failure.doc === "anderes"} href="/vertrag" className="w-full sm:w-auto">
        Anderes Dokument hochladen
      </Button>
    );
    return failure.doc === "mietzinserhoehung" ? (
      <Problem icon={<FileQuestion size={32} aria-hidden />} title="Das ist eine Mietzinserhöhung" text={failure.error}>
        <Button variant="primary" arrow href="/anfechtung/erhoehung" className="w-full sm:w-auto">
          Erhöhung prüfen
        </Button>
        {upload}
      </Problem>
    ) : failure.doc ? (
      <Problem icon={<FileQuestion size={32} aria-hidden />} title="Das ist kein Mietvertrag" text={failure.error}>
        {upload}
      </Problem>
    ) : (
      <Problem icon={<FileWarning size={32} aria-hidden />} title="Die Prüfung hat nicht geklappt" text={failure.error}>
        <Button variant="primary" onClick={() => { setFailure(null); setAttempt((n) => n + 1); }} className="w-full sm:w-auto">
          Nochmals versuchen
        </Button>
        {upload}
      </Problem>
    );
  }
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

/** A check that ends without a result: centred where the wait was, with the way on instead of a dead end. */
function Problem({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children: ReactNode }) {
  return (
    <div className={frame}>
      <StepHeader back="/vertrag" step={2} />
      <div role="alert" className="mx-auto mt-12 flex max-w-[52ch] flex-col items-center gap-4 text-center lg:mt-20">
        <span className="grid size-16 place-items-center rounded-full bg-yellow-soft text-ink">{icon}</span>
        <h1 className="t-h2">{title}</h1>
        <p className="t-body text-ink-2">{text}</p>
        <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">{children}</div>
      </div>
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <PruefungPage />
    </PageTransition>
  );
}
