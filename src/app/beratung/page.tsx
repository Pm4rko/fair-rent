"use client";
import { useState } from "react";
import { ExternalLink, Landmark, Users } from "lucide-react";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { SelectField } from "@/components/ui/Field";
import { beratung, national } from "@/data/beratung";
import { CANTONS, cantonName, type CantonCode } from "@/domain/rent/cantons";
import { useFlow } from "@/state/FlowProvider";

function Place({ icon: Icon, role, name, url, text }: { icon: typeof Users; role: string; name: string; url: string; text: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="group lift flex h-full flex-col gap-4 rounded-card border border-line bg-paper p-5 lg:p-7">
      <span className="grid size-12 place-items-center rounded-[14px] bg-green-soft">
        <Icon size={24} strokeWidth={1.75} aria-hidden />
      </span>
      <span>
        <span className="t-meta block">{role}</span>
        <span className="mt-1 block text-lg/7 font-semibold">{name}</span>
        <span className="t-body-s mt-2 block text-ink-2">{text}</span>
      </span>
      <span className="mt-auto inline-flex items-center gap-2 font-semibold text-green-ink">
        <span className="word-draw">Zur Website</span>
        <ExternalLink size={16} className="nudge" aria-hidden />
        <span className="sr-only">(neues Fenster)</span>
      </span>
    </a>
  );
}

function BeratungPage() {
  const { state } = useFlow();
  const [picked, setPicked] = useState<CantonCode | "">("");
  // The canton from the comparison, until the visitor picks another one.
  const canton = picked || state.rent?.canton || "";
  const here = canton ? beratung[canton] : null;

  return (
    <div className={frame}>
      <h1 className="t-h1">Beratung in deinem Kanton</h1>
      <p className="mt-3 max-w-[60ch] text-lg/7 text-ink-2">
        Der Mieterverband berät dich zu deinem Fall. Die Schlichtungsbehörde ist die
        Stelle, bei der du eine Anfechtung einreichst. Das Verfahren dort ist kostenlos.
      </p>

      <div className="mt-8 max-w-[360px]">
        <SelectField label="Kanton" value={canton} onChange={(e) => setPicked(e.target.value as CantonCode)}>
          <option value="">Bitte wählen</option>
          {CANTONS.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </SelectField>
      </div>

      {here ? (
        <section aria-label={`Beratung im Kanton ${cantonName(canton as CantonCode)}`} aria-live="polite" className="mt-8 grid gap-4 md:grid-cols-2 lg:gap-6">
          <Place icon={Users} role="Beratung" name={here.tenants.name} url={here.tenants.url} text="Hilft dir einschätzen, ob sich ein Schritt lohnt, und begleitet dich auf Wunsch." />
          <Place icon={Landmark} role="Schlichtungsbehörde" name={here.conciliation.name} url={here.conciliation.url} text="Hier reichst du Anfechtungen ein. Die Behörde versucht, eine Einigung zu finden." />
        </section>
      ) : (
        <p className="t-body-s mt-6 text-muted">Wähle deinen Kanton, dann siehst du die zuständigen Stellen.</p>
      )}

      <section aria-labelledby="schweiz" className="mt-12 max-w-[68ch]">
        <h2 id="schweiz" className="t-h3">
          Für die ganze Schweiz
        </h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {national.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="group flex min-h-14 items-center justify-between gap-4 py-3 font-semibold">
                <span className="word-draw">{l.name}</span>
                <ExternalLink size={18} className="nudge shrink-0" aria-hidden />
                <span className="sr-only">(neues Fenster)</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="t-caption mt-3 text-muted">Links geprüft am 05.12.2026. Kantone ändern ihre Seiten manchmal; die Liste des BWO ist immer aktuell.</p>
      </section>
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <BeratungPage />
    </PageTransition>
  );
}
