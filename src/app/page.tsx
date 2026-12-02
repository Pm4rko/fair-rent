"use client";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChevronRight, MapPin, Users } from "lucide-react";
import type { ReactNode } from "react";
import { EXPERT_ANSWER_TIME, useExpertDialog } from "@/components/shell/ExpertDialog";
import { QuickRentForm } from "@/components/rent/RentForm";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { ListRow } from "@/components/ui/ListRow";
import { frame } from "@/components/layout";
import { cn, lift, press } from "@/components/ui/cn";
import { BrandMark } from "@/components/shell/BrandMark";
import { PageTransition } from "@/components/motion/PageTransition";

const topics = [
  { slug: "anfangsmiete", label: "Anfangsmiete" },
  { slug: "depot", label: "Depot" },
  { slug: "nebenkosten", label: "Nebenkosten" },
  { slug: "maengel", label: "Mängel" },
  { slug: "kuendigung", label: "Kündigung" },
  { slug: "auszug", label: "Auszug" },
];

const twoCols = "lg:grid-cols-[minmax(0,740fr)_minmax(0,520fr)]";

function StartPage() {
  const { open } = useExpertDialog();
  return (
    <>
      {/* Hero: the one dark band of the app, in the logo's forest green. */}
      <section aria-labelledby="hero" className="bg-forest text-bg">
        {/* Phone order: headline, form, then the deadline hint, so the main action is in the first screen. */}
        <div className={cn("mx-auto grid w-full max-w-[1344px] gap-6 px-4 pt-7 pb-10 lg:grid-rows-[auto_auto] lg:gap-x-16 lg:gap-y-0 lg:px-8 lg:pt-16 lg:pb-20", twoCols)}>
          <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <h1 id="hero" className="t-display text-bg">
              Ist deine Miete{" "}
              <span className="inline-block rounded-[12px] bg-amber px-2.5 text-forest lg:rounded-[14px] lg:px-3.5">fair?</span>
            </h1>
            <p className="mt-4 text-base/6 text-bg/85 lg:mt-8 lg:max-w-[600px] lg:text-lg/7">
              <span className="lg:hidden">
                Für Mietende in der Schweiz: Miete vergleichen, Vertrag prüfen lassen und eine zu hohe Anfangsmiete anfechten – in
                einfacher Sprache.
              </span>
              <span className="hidden lg:inline">
                Für Mietende in der Schweiz: Vergleiche deine Miete, lass deinen Vertrag prüfen und fechte eine zu hohe Anfangsmiete
                an – in einfacher Sprache und mit den passenden Gesetzesartikeln.
              </span>
            </p>
          </div>

          <Card as="section" className="text-ink shadow-float lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center lg:p-8">
            <div className="flex items-center gap-3">
              <BrandMark size={44} animate />
              <div>
                <h2 id="schnellvergleich" className="t-h3">
                  Miete vergleichen
                </h2>
                <p className="t-body-s text-ink-2">3 Angaben – Ergebnis in 1 Minute. Gratis.</p>
              </div>
            </div>
            <div className="mt-5">
              <QuickRentForm />
            </div>
          </Card>

          <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
            <Link
              href="/anfechtung"
              className={cn(
                // Its focus ring sits on forest green: amber keeps it visible (green would be ~2.3:1).
                "group flex items-center gap-4 rounded-[16px] border-[1.5px] border-amber/80 bg-paper py-3.5 pr-4 pl-3.5 text-ink focus-visible:outline-amber lg:mt-8 lg:w-fit",
                lift,
                press,
              )}
            >
              <IconTile icon={CalendarDays} tone="amber" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-base/6 font-semibold text-ink">Neu eingezogen?</span>
                <span className="t-body-s text-ink-2">Anfangsmiete innert 30 Tagen anfechten – kostenlos prüfen</span>
              </span>
              <ChevronRight
                size={20}
                className="shrink-0 text-ink-2 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <Trust items={["Vergleich gratis", "Ohne Anmeldung", "Keine Weitergabe an Vermieter"]} className="mt-6 flex flex-wrap" />
          </div>
        </div>
      </section>

      <div className={frame}>
        <section aria-labelledby="aufgaben" className="mt-4 lg:mt-6">
          <h2 id="aufgaben" className="t-h2">
            Was möchtest du tun?
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line lg:mt-6">
            <TaskRow
              href="/vergleich"
              title="Miete vergleichen"
              short="In 1 Minute sehen, ob deine Miete üblich ist"
              text="Sieh in 1 Minute, ob deine Miete im üblichen Rahmen liegt."
              meta={<span className="t-body-s text-muted">Gratis</span>}
            />
            <TaskRow
              href="/vertrag"
              title="Vertrag prüfen"
              short="Auffällige Klauseln finden und verstehen"
              text="Wir markieren auffällige Klauseln und erklären sie dir verständlich."
              meta={<span className="t-body-s text-muted">Vorabcheck gratis</span>}
            />
            <TaskRow
              href="/anfechtung"
              title="Anfangsmiete anfechten"
              short="Neu eingezogen und die Miete ist zu hoch?"
              text="Neu eingezogen und die Miete ist zu hoch? Wir prüfen, ob sich eine Anfechtung lohnt."
              meta={<Badge tone="frist">Frist: 30 Tage nach Einzug</Badge>}
            />
          </ul>
        </section>

        <div className={cn("mt-10 grid items-start gap-6 lg:mt-16 lg:gap-5", twoCols)}>
          <Card as="section">
            <h2 className="t-h3">Mietrecht einfach erklärt</h2>
            <p className="t-body-s mt-2 hidden text-ink-2 lg:block">
              Artikel zum Nachlesen – in einfacher Sprache, mit Gesetzesartikel.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2.5 lg:mt-5">
              {topics.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/hilfe/${t.slug}`}
                    className={cn(
                      "inline-flex h-11 items-center rounded-full border border-line-strong bg-paper px-4 text-[15px]/5 font-semibold text-ink",
                      "transition-[border-color,background-color,scale] duration-150 hover:border-forest hover:bg-green-soft/50",
                      press,
                    )}
                  >
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <section className="flex flex-col gap-3 lg:rounded-card lg:bg-paper lg:p-7 lg:shadow-card">
            {/* The phone design shows only the row; the heading stays for screen readers. */}
            <h2 className="t-h3 sr-only lg:not-sr-only lg:mb-1">Lieber mit einem Menschen?</h2>
            <ListRow
              icon={Users}
              title="Fachperson fragen"
              subtitle={`Bestätigt die Einschätzung · ${EXPERT_ANSWER_TIME}`}
              onClick={() => open("allgemein")}
            />
            <div className="hidden lg:block">
              <ListRow
                icon={MapPin}
                title="Beratungsstellen in deiner Nähe"
                subtitle="Mieterverband, Schlichtungsbehörde, Rechtsauskunft"
                href="/naechste-schritte"
              />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function Trust({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("gap-x-6 gap-y-1.5", className)}>
      {items.map((t) => (
        <li key={t} className="t-body-s flex items-center gap-2 text-bg/85">
          <Check size={18} strokeWidth={2.25} className="shrink-0 text-amber" aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  );
}

type TaskProps = { href: string; title: string; short: string; text: string; meta: ReactNode };

/** One row of the task list: the whole row is the link; the arrow fills and nudges on hover. */
function TaskRow({ href, title, short, text, meta }: TaskProps) {
  return (
    <li>
      <Link
        href={href}
        className="group flex min-h-[84px] items-center gap-4 py-4 transition-colors duration-150 hover:bg-paper/70 lg:min-h-[104px] lg:gap-8 lg:px-4 lg:py-5"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-8">
          <span className="t-h3 lg:w-[300px] lg:shrink-0 lg:text-[24px]/8">{title}</span>
          <span className="t-body-s text-ink-2 lg:hidden">{short}</span>
          <span className="t-body hidden flex-1 text-ink-2 lg:block">{text}</span>
          <span className="mt-1 self-start lg:mt-0 lg:self-center">{meta}</span>
        </span>
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full bg-surface text-forest",
            "transition-[background-color,color,translate] duration-200 ease-out group-hover:bg-forest group-hover:text-paper motion-safe:group-hover:translate-x-1",
          )}
          aria-hidden
        >
          <ArrowRight size={18} strokeWidth={2.25} />
        </span>
      </Link>
    </li>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <StartPage />
    </PageTransition>
  );
}
