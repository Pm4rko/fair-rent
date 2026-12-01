import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Scale } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { articles, getArticle } from "@/content/articles";

type Props = { params: Promise<{ thema: string }> };

export const generateStaticParams = () => articles.map((a) => ({ thema: a.slug }));

export async function generateMetadata({ params }: Props) {
  const a = getArticle((await params).thema);
  return { title: a ? `${a.title} – FairRent` : "FairRent" };
}

export default async function ArtikelPage({ params }: Props) {
  const a = getArticle((await params).thema);
  if (!a) notFound();

  return (
    <div className="mx-auto w-full max-w-[1344px] px-4 pt-4 lg:px-8 lg:pt-8">
      <Link href="/hilfe" className="group inline-flex min-h-11 items-center gap-3 rounded-full pr-3 text-base/6 font-semibold text-ink">
        <span className="grid size-11 place-items-center rounded-full border border-line bg-paper group-hover:border-line-strong" aria-hidden>
          <ChevronLeft size={20} />
        </span>
        Alle Themen
      </Link>

      <h1 className="t-h1 mt-4 lg:mt-8">{a.title}</h1>
      <p className="mt-2 text-base/6 text-ink-2 lg:text-lg/7">{a.teaser}</p>

      {a.status === "bald" ? (
        <div className="mt-6 flex max-w-[68ch] flex-col items-start gap-5 lg:mt-10">
          <Notice tone="info" title="Dieser Artikel folgt bald">
            Wir schreiben diesen Artikel gerade. Bis dahin helfen dir Fachpersonen und Beratungsstellen weiter.
          </Notice>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" href="/naechste-schritte#beratung">Beratung in deiner Nähe</Button>
            <Button variant="secondary" href="/hilfe">Zur Mietrecht-Hilfe</Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,776fr)_minmax(0,440fr)] lg:gap-16">
          <Card className="flex flex-col gap-6 lg:gap-8">
            {a.sections.map((s) => (
              <section key={s.heading} className="max-w-[68ch]">
                <h2 className="t-h3 mb-2">{s.heading}</h2>
                <p className="text-base/6 text-ink-2 lg:text-lg/7">{s.text}</p>
              </section>
            ))}
          </Card>

          <aside className="flex flex-col gap-5">
            <h2 className="sr-only">Gesetz</h2>
            {a.law.map((l) => (
              <div key={l.article} className="rounded-[12px] bg-petrol-soft p-4">
                <p className="flex items-center gap-2 font-mono text-[15px]/5 font-medium text-petrol">
                  <Scale size={18} aria-hidden />
                  {l.article}
                </p>
                <p className="t-body-s mt-1.5 text-ink-2">{l.text}</p>
              </div>
            ))}
            {a.cta && (
              <Button variant="primary" href={a.cta.href} arrow className="w-full">
                {a.cta.label}
              </Button>
            )}
            <Notice tone="info" title="Keine Rechtsberatung">
              Dieser Artikel gibt dir einen Überblick und ersetzt keine Beratung. Bei Unsicherheit helfen dir Fachpersonen und Beratungsstellen.
            </Notice>
          </aside>
        </div>
      )}
    </div>
  );
}
