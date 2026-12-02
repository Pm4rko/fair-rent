"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, CalendarDays, Check, ChevronRight, FileText, Gavel, MapPin, Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { EXPERT_ANSWER_TIME, useExpertDialog } from "@/components/shell/ExpertDialog";
import { QuickRentForm } from "@/components/rent/RentForm";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { ListRow } from "@/components/ui/ListRow";
import { frame } from "@/components/layout";
import { cn, press } from "@/components/ui/cn";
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
    <div className={frame}>
      <section aria-labelledby="hero" className={cn("grid gap-6 lg:items-center lg:gap-5", twoCols)}>
        <div>
          <h1 id="hero" className="t-display">
            Ist deine Miete{" "}
            <span className="inline-block rounded-[12px] bg-amber px-2.5 lg:rounded-[14px] lg:px-3.5">fair?</span>
          </h1>
          <p className="mt-4 text-base/6 text-ink-2 lg:mt-8 lg:max-w-[600px] lg:text-lg/7">
            <span className="lg:hidden">
              Für Mietende in der Schweiz: Miete vergleichen, Vertrag prüfen lassen und eine zu hohe Anfangsmiete anfechten – in
              einfacher Sprache.
            </span>
            <span className="hidden lg:inline">
              Für Mietende in der Schweiz: Vergleiche deine Miete, lass deinen Vertrag prüfen und fechte eine zu hohe Anfangsmiete
              an – in einfacher Sprache und mit den passenden Gesetzesartikeln.
            </span>
          </p>
          <Link
            href="/anfechtung"
            className={cn(
              "mt-6 flex items-center gap-4 rounded-[16px] border-[1.5px] border-warn/50 bg-paper py-3.5 pr-4 pl-3.5 hover:border-warn lg:mt-7 lg:w-fit",
              press,
            )}
          >
            <IconTile icon={CalendarDays} tone="amber" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base/6 font-semibold text-ink">Neu eingezogen?</span>
              <span className="t-body-s text-ink-2">Anfangsmiete innert 30 Tagen anfechten – kostenlos prüfen</span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-ink-2" aria-hidden />
          </Link>
          <Trust items={["Vergleich gratis", "Ohne Anmeldung", "Keine Weitergabe an Vermieter"]} className="mt-6 hidden lg:flex" />
        </div>

        <Card as="section" className="lg:p-8">
          <h2 className="t-h3">Miete vergleichen</h2>
          <p className="t-body-s mt-2 mb-5 text-ink-2">3 Angaben – Ergebnis in 1 Minute. Gratis.</p>
          <QuickRentForm />
        </Card>

        <Trust items={["Vergleich gratis · ohne Anmeldung", "Keine Weitergabe an Vermieter"]} className="-mt-2 flex-col lg:hidden" />
      </section>

      <section aria-labelledby="aufgaben" className="mt-10 lg:mt-16">
        <h2 id="aufgaben" className="t-h2">Was möchtest du tun?</h2>
        <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-5">
          <TaskCard
            href="/vergleich"
            icon={BarChart3}
            title="Miete vergleichen"
            text="Sieh in 1 Minute, ob deine Miete im üblichen Rahmen liegt."
            meta={<span className="t-body-s text-muted">Gratis</span>}
            className="hidden lg:flex"
          />
          <TaskCard
            href="/vertrag"
            icon={FileText}
            title="Vertrag prüfen"
            short="Auffällige Klauseln finden und verstehen"
            text="Wir markieren auffällige Klauseln und erklären sie dir verständlich."
            meta={<span className="t-body-s text-muted">Vorabcheck gratis</span>}
          />
          <TaskCard
            href="/anfechtung"
            icon={Gavel}
            title="Anfangsmiete anfechten"
            short="Neu eingezogen und die Miete ist zu hoch?"
            text="Neu eingezogen und die Miete ist zu hoch? Wir prüfen, ob sich eine Anfechtung lohnt."
            meta={<Badge tone="frist">Frist: 30 Tage nach Einzug</Badge>}
            highlight
          />
        </div>
      </section>

      <div className={cn("mt-6 grid items-start gap-6 lg:mt-16 lg:gap-5", twoCols)}>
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
                    "inline-flex h-11 items-center rounded-full border border-line-strong bg-paper px-4 text-[15px]/5 font-semibold text-ink hover:border-ink",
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
          <h2 className="t-h3 sr-only lg:not-sr-only lg:mb-1">
            Lieber mit einem Menschen?
          </h2>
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
  );
}

function Trust({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("gap-x-6 gap-y-1.5", className)}>
      {items.map((t) => (
        <li key={t} className="t-body-s flex items-center gap-2 text-ink-2">
          <Check size={18} strokeWidth={2.25} className="shrink-0 text-ok" aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  );
}

type TaskProps = {
  href: string;
  icon: LucideIcon;
  title: string;
  short?: string;
  text: string;
  meta: ReactNode;
  highlight?: boolean;
  className?: string;
};

/** Phone: compact row with chevron. Desktop: tall card with the meta line and a round arrow at the bottom. */
function TaskCard({ href, icon, title, short, text, meta, highlight, className }: TaskProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-card bg-paper p-5 shadow-card lg:min-h-[294px] lg:flex-col lg:items-stretch lg:gap-0 lg:p-7",
        highlight && "border-[1.5px] border-warn/50",
        press,
        className,
      )}
    >
      <IconTile icon={icon} size={48} tone={highlight ? "amber" : "surface"} />
      <span className="flex min-w-0 flex-1 flex-col gap-1 lg:mt-5 lg:flex-none lg:gap-2">
        <span className="t-h3">{title}</span>
        <span className="t-body-s text-ink-2 lg:hidden">{short ?? text}</span>
        <span className="t-body hidden text-ink-2 lg:block">{text}</span>
        <span className="mt-1 self-start lg:hidden">{meta}</span>
      </span>
      <span className="mt-auto hidden items-center justify-between pt-8 lg:flex">
        {meta}
        <span
          className={cn(
            "grid size-10 place-items-center rounded-full transition-colors duration-100",
            highlight ? "bg-ink text-paper" : "bg-surface text-ink group-hover:bg-line",
          )}
          aria-hidden
        >
          <ArrowRight size={18} strokeWidth={2.25} />
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-ink-2 lg:hidden" aria-hidden />
    </Link>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <StartPage />
    </PageTransition>
  );
}
