import { BackLink } from "@/components/BackLink";
import { Notice } from "@/components/ui/Notice";
import { Stepper } from "@/components/ui/Stepper";
import { RentForm } from "@/components/rent/RentForm";
import { QUERY } from "@/components/rent/rent-form";

type Search = Promise<Record<string, string | string[] | undefined>>;

const contract = [
  { label: "Nettomietzins", value: "CHF 2'150.–", mark: true },
  { label: "Nebenkosten (akonto)", value: "CHF 220.–" },
  { label: "Total pro Monat", value: "CHF 2'370.–" },
];

export default async function VergleichPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? sp[k].slice(0, 100) : undefined);
  const query = { location: get(QUERY.location), rooms: get(QUERY.rooms), netRent: get(QUERY.netRent) };

  return (
    <div className="mx-auto w-full max-w-[1344px] px-4 pt-4 pb-6 lg:px-8 lg:pt-9">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <BackLink href="/">Zurück</BackLink>
        <div className="lg:w-80">
          <Stepper step={1} total={2} label="Angaben" />
        </div>
      </div>

      <h1 className="t-h1 mt-5 lg:mt-8">Erzähl uns kurz von deiner Wohnung</h1>
      <p className="mt-2 text-base/6 text-ink-2 lg:mt-3 lg:text-lg/7">
        Drei Angaben genügen. Mit dem Mietbeginn zeigen wir dir auch, ob eine Frist läuft.
      </p>

      <div className="mt-6 grid gap-5 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-16">
        <RentForm query={query} />
        <aside className="flex flex-col gap-5">
          <section aria-labelledby="netto-hilfe" className="hidden rounded-card bg-surface p-7 lg:block">
            <h2 id="netto-hilfe" className="t-h3">Wo finde ich die Nettomiete?</h2>
            <p className="t-body-s mt-3 text-ink-2">
              Auf der ersten Seite deines Mietvertrags. Die Nettomiete ist die Miete ohne Nebenkosten.
            </p>
            <figure className="mt-4 rounded-[16px] border border-line bg-paper p-3.5">
              <figcaption className="t-label-mono px-0.5 text-muted">Mietvertrag · Seite 1</figcaption>
              <dl className="mt-2 flex flex-col">
                {contract.map((r) => (
                  <div
                    key={r.label}
                    className={`flex items-center justify-between rounded-[8px] px-2.5 py-2.5 ${r.mark ? "bg-mark font-semibold" : ""}`}
                  >
                    <dt className="text-sm/5 text-ink">{r.label}</dt>
                    <dd className="font-mono text-[15px]/5 text-ink">{r.value}</dd>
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
