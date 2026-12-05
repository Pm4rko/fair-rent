"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/components/ui/cn";
import { UploadZone } from "@/components/contract/UploadZone";
import { StepHeader } from "@/components/contract/StepHeader";
import { columns, frame } from "@/components/layout";
import { Skeleton } from "@/components/Skeleton";
import { formatChfDash } from "@/domain/money";
import { services } from "@/services";
import { prices } from "@/services/types";
import { setContractFiles } from "@/state/contract-file";
import { useFlow } from "@/state/FlowProvider";
import type { ContractRef } from "@/state/flow";
import { PageTransition } from "@/components/motion/PageTransition";

const costs = [
  { title: "Gratis-Vorabcheck", text: "Zeigt, wie viele Klauseln auffällig sind", price: prices.vorabcheck, free: true },
  { title: "Details freischalten", text: "Erklärung, Gesetzesartikel, Musterbrief", price: prices.details },
  { title: "+ Fachperson bestätigt", text: "Mietrechts-Fachperson prüft nach", price: prices.expertAddon },
];

const steps = [
  ["Hochladen", "PDF oder Foto"],
  ["Gratis-Vorabcheck", "Wie viele Klauseln auffallen"],
  ["Details freischalten", "Erklärung & Musterbrief"],
];

function VertragPage() {
  const { state, dispatch, ready } = useFlow();
  const router = useRouter();

  if (!ready) return <Skeleton />;

  function start(input: ContractRef) {
    if (input.kind === "sample") setContractFiles([]);
    // A new contract starts a new check (drops plan and payment); re-uploading the same file after a reload keeps them.
    const prev = state.contract.input;
    const same = prev?.kind === "file" && input.kind === "file" && prev.name === input.name && prev.size === input.size;
    if (!same) dispatch({ type: "clearContract" });
    dispatch({ type: "setContractInput", input });
    router.push("/vertrag/vorabcheck", { transitionTypes: ["nav-forward"] });
  }

  return (
    <div className={frame}>
      <StepHeader back="/" step={1} />
      <h1 className="t-h1 mt-6 lg:mt-8">Lass deinen Mietvertrag prüfen</h1>
      <p className="mt-2 text-base/6 lg:text-lg/7 max-w-[776px] text-ink-2 lg:mt-3">
        Wir markieren auffällige Klauseln und erklären sie in einfacher Sprache
        <span className="max-lg:hidden"> – jeweils mit dem passenden Gesetzesartikel</span>.
      </p>

      <div className={cn(columns, "mt-6 lg:mt-9")}>
        <div className="flex flex-col gap-6">
          <UploadZone onFile={({ name, size }) => start({ kind: "file", name, size })} />

          <div className="flex flex-col gap-4 rounded-card bg-green-soft p-5 lg:flex-row lg:items-center lg:gap-6 lg:py-4 lg:pr-5">
            <p className="t-body flex-1 text-ink">
              Kein Vertrag zur Hand? Teste<span className="max-lg:hidden"> FairRent</span> mit einem erfundenen Beispielvertrag.
            </p>
            <Button variant="primary" size="m" arrow onClick={() => start({ kind: "sample" })} className="w-full lg:w-auto">
              Mit Beispielvertrag testen
            </Button>
          </div>

          <ol className="hidden gap-3 lg:grid lg:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title} className="flex items-center gap-3 rounded-[16px] border border-line bg-paper px-4 py-4">
                <span className="t-caption grid size-7 shrink-0 place-items-center rounded-full bg-ink text-paper" aria-hidden>
                  {i + 1}
                </span>
                <span className="flex flex-col">
                  <span className="text-[15px]/5 font-semibold text-ink">{title}</span>
                  <span className="t-body-s text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <aside className="flex flex-col gap-5">
          <Card>
            <h2 className="t-h3">Was kostet das?</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {costs.map((c) => (
                <li
                  key={c.title}
                  className={cn("flex items-center gap-4 rounded-[12px] px-3.5 py-3", c.free ? "bg-ok-soft" : "bg-surface")}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[15px]/5 font-semibold text-ink">{c.title}</span>
                    <span className="t-body-s text-ink-2">{c.text}</span>
                  </span>
                  <span className={cn("t-button shrink-0", c.free ? "text-ok" : "text-ink")}>{formatChfDash(c.price)}</span>
                </li>
              ))}
            </ul>
            <p className="t-body-s mt-4 text-ink-2">
              Einmalig, kein Abo. Mietpreisvergleich und Mietrecht-Infos sind immer gratis.
            </p>
          </Card>
          {/* Storage, redaction and deletion are promises of a real analyzer; the demo never uploads anything. */}
          <Notice tone="vertrauen" title="Sicher & vertraulich">
            {services.contractAnalyzer.isSimulated
              ? "Im Testmodus bleibt deine Datei auf deinem Gerät – sie wird weder hochgeladen noch gespeichert."
              : "Verschlüsselt übertragen und nicht gespeichert. Namen, Adressen und Kontonummern schwärzen wir vor der Prüfung. Fotos liest die KI dafür einmal ungeschwärzt. Die KI läuft bei Cloudflare, nutzt deine Daten nicht zum Training und behält nichts."}
          </Notice>
          <Notice tone="info" title="Keine Rechtsberatung">
            Bei Unsicherheit bestätigt eine Fachperson die Einschätzung oder wir zeigen dir passende Beratungsstellen.
          </Notice>
        </aside>
      </div>
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <VertragPage />
    </PageTransition>
  );
}
