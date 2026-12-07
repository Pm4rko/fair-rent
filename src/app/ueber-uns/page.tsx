import Link from "next/link";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata = { title: "Über uns – FairRent" };

const team = ["Noël", "Younes", "Tino", "Marko"];

export default function UeberUnsPage() {
  return (
    <PageTransition>
      <div className={frame}>
        <article className="mx-auto max-w-[68ch]">
          <h1 className="t-h1">Über uns</h1>
          <p className="mt-4 text-lg/7 text-ink-2">
            FairRent ist ein Schulprojekt von vier Lernenden der Klasse INA4c am Gewerblichen Berufs- und
            Weiterbildungszentrum St.Gallen (GBS), entstanden in den Modulen M241 und M245.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Team">
            {team.map((n) => (
              <li key={n} className="rounded-full bg-green-soft px-4 py-2 font-semibold">
                {n}
              </li>
            ))}
          </ul>

          <h2 className="t-h3 mt-12">Warum FairRent?</h2>
          <p className="mt-3 text-ink-2">
            Viele Mietende kennen ihre Rechte nur teilweise. In unserer Umfrage mit 9 Personen sagten alle, sie kennen
            ihre Rechte nur teilweise oder kaum. Laut Miet-Barometer 2026 haben nur 5 % ihre Anfangsmiete je
            angefochten, obwohl das in 75 % der Fälle ganz oder teilweise erfolgreich war.
          </p>

          <h2 className="t-h3 mt-10">Wie wir vorgegangen sind</h2>
          <p className="mt-3 text-ink-2">
            Wir haben drei Ideen als Klickprototypen gebaut und mit 27 Mietenden getestet. FairRent hat am besten
            abgeschnitten. Diese Web-App ist der nächste Schritt: Sie rechnet mit echten Mietpreisen des Bundesamts für
            Statistik und echten Fristen.
          </p>

          <h2 className="t-h3 mt-10">Was FairRent nicht ist</h2>
          <p className="mt-3 text-ink-2">
            FairRent ersetzt keine Rechtsberatung. Für deinen Fall hilft dir eine{" "}
            <Link href="/beratung" className="font-semibold text-green-ink underline underline-offset-4">
              Beratungsstelle
            </Link>
            . Woher unsere Zahlen und Gesetzestexte kommen, steht unter{" "}
            <Link href="/quellen" className="font-semibold text-green-ink underline underline-offset-4">
              Quellen
            </Link>
            .
          </p>
        </article>
      </div>
    </PageTransition>
  );
}
