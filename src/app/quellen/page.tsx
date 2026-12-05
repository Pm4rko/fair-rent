import { ExternalLink } from "lucide-react";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata = { title: "Quellen – FairRent" };

type Source = { name: string; what: string; href: string };

const groups: { title: string; sources: Source[] }[] = [
  {
    title: "Mietpreise und Karten",
    sources: [
      { name: "Bundesamt für Statistik (BFS), Strukturerhebung 2024", what: "Durchschnittliche Nettomiete nach Kanton und Zimmerzahl (T 09.03.03.01)", href: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/36398431/master" },
      { name: "Bundesamt für Statistik (BFS), Strukturerhebung 2024", what: "Miete pro m² nach Kanton und Zimmerzahl (T 09.03.03.05)", href: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/36398447/master" },
      { name: "Bundesamt für Statistik (BFS), Strukturerhebung 2024", what: "Miete nach Wohndauer und Kanton (T 09.03.03.64)", href: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/36398542/master" },
      { name: "swisstopo, swissBOUNDARIES3D", what: "Kantonsgrenzen der Karte", href: "https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissboundaries3d" },
      { name: "Bundesamt für Wohnungswesen (BWO)", what: "Hypothekarischer Referenzzinssatz", href: "https://www.bwo.admin.ch/de/referenzzinssatz" },
    ],
  },
  {
    title: "Gesetze",
    sources: [
      { name: "Obligationenrecht (OR), Art. 253–273c", what: "Mietrecht: Depot, Nebenkosten, Mängel, Mietzins, Kündigung", href: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de" },
      { name: "Verordnung über die Miete und Pacht von Wohn- und Geschäftsräumen (VMWG)", what: "Nebenkosten, Referenzzinssatz, Formular für Erhöhungen", href: "https://www.fedlex.admin.ch/eli/cc/1990/835_835_835/de" },
    ],
  },
  {
    title: "Mietrecht erklärt",
    sources: [
      { name: "Mieterinnen- und Mieterverband Schweiz", what: "Ratgeber Mietrecht", href: "https://www.mieterverband.ch" },
      { name: "mietrechtspraxis | mp", what: "Mietrecht und paritätische Lebensdauertabelle", href: "https://www.mietrecht.ch/" },
      { name: "Mieterverband / Sotomo: Miet-Barometer 2026", what: "Wie oft Mietende ihre Anfangsmiete anfechten", href: "https://www.mieterverband.ch/upd_fm_media/mvs/kurzbericht_d_final.pdf" },
    ],
  },
];

export default function QuellenPage() {
  return (
    <PageTransition>
      <div className={frame}>
        <article className="mx-auto max-w-[68ch]">
          <h1 className="t-h1">Quellen</h1>
          <p className="mt-4 text-lg/7 text-ink-2">
            Woher die Zahlen und Gesetzestexte in FairRent kommen. Die Daten von BFS und swisstopo sind Open Government
            Data und dürfen mit Quellenangabe verwendet werden.
          </p>
          {groups.map((g) => (
            <section key={g.title} aria-labelledby={`q-${g.title}`} className="mt-10">
              <h2 id={`q-${g.title}`} className="t-h3">
                {g.title}
              </h2>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {g.sources.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="group flex min-h-16 items-center justify-between gap-4 py-3">
                      <span>
                        <span className="block font-semibold">{s.name}</span>
                        <span className="t-body-s text-ink-2">{s.what}</span>
                      </span>
                      <ExternalLink size={18} className="nudge shrink-0" aria-hidden />
                      <span className="sr-only">(neues Fenster)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </article>
      </div>
    </PageTransition>
  );
}
