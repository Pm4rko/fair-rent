import { Card } from "@/components/ui/Card";
import { columns, frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { formatChfDash } from "@/domain/money";
import { prices, REDUCED_FOR } from "@/services/types";
import { DonateForm } from "./DonateForm";

export const metadata = { title: "Spenden – FairRent" };

// Same split as the Mappe (Finanzierung): free for everyone, paid only where a person works for you.
const free = ["Miete vergleichen", "Mietvertrag prüfen lassen, mit Erklärung und Musterbrief", "Mietrecht-Hilfe, Fristen und Gesuch"];
const paid = [
  { title: "Fachperson prüft nach", price: prices.expert, reduced: prices.expertReduced },
  { title: "Begleitung bei der Anfechtung", price: prices.begleitung, reduced: prices.begleitungReduced },
];

export default function SpendenPage() {
  return (
    <PageTransition>
      <div className={frame}>
        <h1 className="t-h1">FairRent unterstützen</h1>
        <p className="mt-2 max-w-[776px] text-base/6 text-ink-2 lg:mt-3 lg:text-lg/7">
          Vergleich, Vertragsprüfung und Mietrecht-Hilfe sind für alle gratis. Mit einer Spende hilfst du, dass das so
          bleibt.
        </p>

        <div className={`${columns} mt-6 lg:mt-9`}>
          <DonateForm />

          <aside className="flex flex-col gap-5">
            <Card as="section">
              <h2 className="t-h3">Was kostet bei FairRent etwas?</h2>
              <p className="t-body-s mt-3 font-semibold text-ink">Gratis</p>
              <ul className="t-body-s mt-1 flex list-disc flex-col gap-1 pl-5 text-ink-2">
                {free.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <p className="t-body-s mt-4 font-semibold text-ink">Kostenpflichtig, weil ein Mensch für dich arbeitet</p>
              <ul className="mt-2 flex flex-col gap-2">
                {paid.map((p) => (
                  <li key={p.title} className="flex items-baseline justify-between gap-4 rounded-[12px] bg-surface px-3.5 py-3">
                    <span className="t-body-s font-semibold text-ink">{p.title}</span>
                    <span className="t-body-s shrink-0 text-right text-ink-2">
                      <span className="font-semibold text-ink">{formatChfDash(p.price)}</span>, reduziert {formatChfDash(p.reduced)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="t-body-s mt-3 text-ink-2">Reduziert für {REDUCED_FOR}, ohne Nachweis.</p>
            </Card>
            <Card as="section">
              <h2 className="t-h3">Wofür wir Geld brauchen</h2>
              <p className="t-body-s mt-3 text-ink-2">
                KI-Prüfung, Server und Datenbank kosten laufend Geld. Tragen sollen das Fördergelder und Partnerschaften,
                zum Beispiel mit dem Mieterverband. Das ist erst ein Konzept. Spenden ergänzen es.
              </p>
              <p className="t-body-s mt-3 text-ink-2">
                Ist deine Miete dank FairRent gesunken? Dann freuen wir uns, wenn du einen kleinen Teil der Ersparnis
                weitergibst. Freiwillig.
              </p>
            </Card>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}
