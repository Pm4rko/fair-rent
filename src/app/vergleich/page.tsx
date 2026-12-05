import { BackLink } from "@/components/BackLink";
import { columns, frame } from "@/components/layout";
import { cn } from "@/components/ui/cn";
import { Notice } from "@/components/ui/Notice";
import { Stepper } from "@/components/ui/Stepper";
import { RENT_STEPS } from "@/components/flow-steps";
import { RentForm } from "@/components/rent/RentForm";
import { PageTransition } from "@/components/motion/PageTransition";
import { ShareRentAction } from "@/components/account/ShareRentAction";
import { IS_PREVIEW } from "@/lib/preview";

const contract = [
  { label: "Nettomietzins", value: "CHF 2'150.–", mark: true },
  { label: "Nebenkosten (akonto)", value: "CHF 220.–" },
  { label: "Total pro Monat", value: "CHF 2'370.–" },
];

function VergleichPage() {
  return (
    <div className={frame}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <BackLink href="/">Zurück</BackLink>
        <div className="lg:shrink-0">
          <Stepper steps={RENT_STEPS} current={1} />
        </div>
      </div>

      {/* The static preview has no server to store a shared rent. */}
      {!IS_PREVIEW && (
        <div className="mt-5 lg:mt-8">
          <ShareRentAction formId="vergleich-form" />
        </div>
      )}

      <h1 id="vergleich-form" className="t-h1 mt-8 scroll-mt-24 lg:mt-12">Erzähl uns kurz von deiner Wohnung</h1>
      <p className="mt-2 text-base/6 text-ink-2 lg:mt-3 lg:text-lg/7">
        Zwei Angaben genügen. Mit Fläche und Mietbeginn wird der Vergleich genauer, und wir zeigen dir, ob eine Frist läuft.
      </p>

      <div className={cn(columns, "mt-6 lg:mt-10")}>
        <RentForm />
        <aside className="flex flex-col gap-5">
          <section aria-labelledby="netto-hilfe" className="hidden rounded-card bg-surface p-7 lg:block">
            <h2 id="netto-hilfe" className="t-h3">Wo finde ich die Nettomiete?</h2>
            <p className="t-body-s mt-3 text-ink-2">
              Auf der ersten Seite deines Mietvertrags. Die Nettomiete ist die Miete ohne Nebenkosten.
            </p>
            <figure className="mt-4 rounded-[16px] border border-line bg-paper p-3.5">
              <figcaption className="t-meta px-0.5">Mietvertrag · Seite 1</figcaption>
              <dl className="mt-2 flex flex-col">
                {contract.map((r) => (
                  <div
                    key={r.label}
                    className={`flex items-center justify-between rounded-[8px] px-2.5 py-2.5 ${r.mark ? "bg-yellow-soft font-semibold" : ""}`}
                  >
                    <dt className="text-sm/5 text-ink">{r.label}</dt>
                    <dd className="text-[15px]/5 font-medium text-ink">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </figure>
          </section>
          <Notice tone="vertrauen" title="Deine Angaben bleiben bei dir">
            Deine Angaben bleiben in deinem Browser und werden nicht an Vermieter oder an uns übertragen.
          </Notice>
        </aside>
      </div>
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <VergleichPage />
    </PageTransition>
  );
}
