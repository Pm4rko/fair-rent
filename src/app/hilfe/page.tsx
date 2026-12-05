import Link from "next/link";
import { CircleHelp, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { ListRow } from "@/components/ui/ListRow";
import { Notice } from "@/components/ui/Notice";
import { cn, press } from "@/components/ui/cn";
import { columns, frame } from "@/components/layout";
import { articles, type Article } from "@/content/articles";
import { ExpertRow } from "./ExpertRow";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata = { title: "Mietrecht-Hilfe – FairRent" };

const faq = [
  { title: "Kann ich die Anfangsmiete anfechten?", href: "/hilfe/anfangsmiete" },
  { title: "Darf die Miete einfach erhöht werden?", href: "/anfechtung/erhoehung" },
  { title: "Wie hoch darf das Depot sein?", href: "/hilfe/depot" },
  { title: "Wer zahlt kleine Reparaturen?", href: "/hilfe/maengel" },
  { title: "Wie lange darf ich die Nebenkostenabrechnung prüfen?", href: "/hilfe/nebenkosten" },
  { title: "Muss eine Kündigung begründet sein?", href: "/hilfe/kuendigung" },
  { title: "Kann ich früher ausziehen?", href: "/hilfe/kuendigung" },
  { title: "Muss ich das Abnahmeprotokoll unterschreiben?", href: "/hilfe/auszug" },
];

function TopicCard({ article: a }: { article: Article }) {
  const featured = a.slug === "anfangsmiete";
  const card = (
    <Card highlight={featured ? "warn" : undefined} className="flex h-full flex-col gap-3">
      <IconTile icon={a.icon} tone={featured ? "yellow" : "surface"} />
      <span className="flex flex-col gap-1">
        <span className="text-base/6 font-semibold text-ink">{a.title}</span>
        {a.status === "live" ? (
          <span className="t-body-s hidden text-ink-2 lg:block">{a.teaser}</span>
        ) : (
          <span className="t-caption text-muted">Folgt bald</span>
        )}
      </span>
    </Card>
  );
  if (a.status !== "live") return card;
  return (
    <Link href={`/hilfe/${a.slug}`} className={`block h-full rounded-card ${press}`}>
      {card}
    </Link>
  );
}

function HilfePage() {
  return (
    <div className={frame}>
      <h1 className="t-h1">Mietrecht einfach erklärt</h1>
      <p className="mt-2 text-base/6 text-ink-2 lg:text-lg/7">
        Kurze Antworten in einfacher Sprache – mit Gesetzesartikel.
      </p>

      <div className={cn(columns, "mt-6 lg:mt-10")}>
        <div className="flex flex-col gap-8 lg:gap-10">
          <section aria-labelledby="themen">
            <h2 id="themen" className="t-h3 mb-4">Themen</h2>
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
              {articles.map((a) => (
                <li key={a.slug}>
                  <TopicCard article={a} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className="t-h3 mb-4">Häufige Fragen</h2>
            <ul className="flex flex-col gap-3">
              {faq.map((q) => (
                <li key={q.title}>
                  <ListRow icon={CircleHelp} title={q.title} subtitle="Antwort in 1 Minute lesen" href={q.href} />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-5">
          <section aria-labelledby="mensch" className="rounded-card bg-surface p-5 lg:p-7">
            <h2 id="mensch" className="t-h3 mb-4">Lieber mit einem Menschen?</h2>
            <div className="flex flex-col gap-3">
              <ExpertRow />
              <ListRow icon={MapPin} title="Beratungsstellen in deiner Nähe" subtitle="Mieterverband, Schlichtungsbehörde" href="/beratung" />
            </div>
          </section>
          <Notice tone="info" title="Keine Rechtsberatung">
            Die Artikel ersetzen keine Beratung. Bei Unsicherheit helfen dir Fachpersonen und Beratungsstellen.
          </Notice>
        </aside>
      </div>
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <HilfePage />
    </PageTransition>
  );
}
