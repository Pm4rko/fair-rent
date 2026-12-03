import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Apartment3D } from "@/components/home/Apartment3D";
import { RentExplorer } from "@/components/home/RentExplorer";
import { QuickRentForm } from "@/components/rent/RentForm";
import { PageTransition } from "@/components/motion/PageTransition";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";
import { articles } from "@/content/articles";

const wrap = "mx-auto w-full max-w-[1344px] px-4 lg:px-8";
const tile = "rounded-card border border-line bg-paper";

export default function StartPage() {
  return (
    <PageTransition>
      {/* Hero: the one dark band, in the logo's forest green. The model fills the right side; text and form stay left. */}
      <section aria-labelledby="hero" className="relative overflow-hidden bg-forest text-bg">
        <Apartment3D className="h-[300px] sm:h-[380px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]" />
        <div className={cn(wrap, "relative pb-10 lg:pointer-events-none lg:flex lg:min-h-[680px] lg:items-center lg:py-20")}>
          <div className="lg:pointer-events-auto lg:w-[480px]">
            <h1 id="hero" className="text-[44px]/[44px] font-bold tracking-[-0.035em] lg:text-[80px]/[76px]">
              Ist deine Miete <span className="text-yellow">fair?</span>
            </h1>
            <p className="mt-5 max-w-[440px] text-lg/7 text-bg/80">
              Vergleiche deine Nettomiete mit dem Durchschnitt in deinem Kanton. Gratis und ohne Anmeldung.
            </p>
            <div className="mt-8 rounded-card bg-paper p-5 text-ink shadow-float lg:p-6">
              <QuickRentForm />
            </div>
          </div>
        </div>
      </section>

      <div className={cn(wrap, "py-12 lg:py-20")}>
        <section aria-labelledby="mieten" className={cn(tile, "p-5 lg:p-10")}>
          <h2 id="mieten" className="t-h2">
            Was Wohnungen kosten
          </h2>
          <div className="mt-6 lg:mt-8">
            <RentExplorer />
          </div>
        </section>

        <section aria-labelledby="aufgaben" className="mt-12 lg:mt-20">
          <h2 id="aufgaben" className="t-h2">
            Was möchtest du tun?
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:mt-8 lg:grid-cols-3 lg:gap-5">
            <Tile href="/vertrag" title="Vertrag prüfen" text="Wir markieren auffällige Klauseln und erklären sie in einfacher Sprache." graphic={<ContractGraphic />}>
              <span className="t-body-s text-muted">Vorabcheck gratis</span>
            </Tile>
            <Tile href="/anfechtung" title="Anfangsmiete anfechten" text="Neu eingezogen und die Miete ist zu hoch? Prüfe, ob sich eine Anfechtung lohnt." graphic={<DeadlineGraphic />}>
              <Badge tone="frist">Frist: 30 Tage nach Einzug</Badge>
            </Tile>
            <li className={cn(tile, "flex flex-col p-6 md:col-span-2 lg:col-span-1 lg:p-7")}>
              <h3 className="t-h3">Mietrecht einfach erklärt</h3>
              <ul className="mt-4 flex flex-col divide-y divide-line border-t border-line">
                {articles.map((a) =>
                  a.status === "live" ? (
                    <li key={a.slug}>
                      <Link href={`/hilfe/${a.slug}`} className="group flex min-h-14 items-center justify-between gap-3 py-3 hover:text-forest">
                        <span>
                          <span className="block font-semibold">{a.title}</span>
                          <span className="t-body-s text-ink-2">{a.teaser}</span>
                        </span>
                        <ArrowRight size={18} className="nudge shrink-0 text-forest" aria-hidden />
                      </Link>
                    </li>
                  ) : (
                    <li key={a.slug} className="flex min-h-11 items-center justify-between py-2 text-muted">
                      {a.title}
                      <span className="t-caption">folgt</span>
                    </li>
                  ),
                )}
              </ul>
            </li>
          </ul>
        </section>
      </div>
    </PageTransition>
  );
}

type TileProps = { href: string; title: string; text: string; graphic: ReactNode; children: ReactNode };

/** A large linked tile: illustration on top, title and one sentence below; the whole tile is the link. */
function Tile({ href, title, text, graphic, children }: TileProps) {
  return (
    <li>
      <Link href={href} className={cn(tile, "lift group flex h-full flex-col overflow-hidden")}>
        <div className="grid h-52 place-items-center bg-surface lg:h-60">{graphic}</div>
        <div className="flex flex-1 flex-col gap-2 p-6 lg:p-7">
          <span className="flex items-center justify-between gap-3">
            <h3 className="t-h3">{title}</h3>
            <ArrowRight size={20} className="nudge shrink-0 text-forest" aria-hidden />
          </span>
          <p className="t-body-s text-ink-2">{text}</p>
          <span className="mt-auto pt-3">{children}</span>
        </div>
      </Link>
    </li>
  );
}

/** A contract page with two clauses marked: what the check does. */
function ContractGraphic() {
  const lines = [70, 92, 84, 0, 64, 90, 78, 0, 88, 58];
  return (
    <svg viewBox="0 0 200 160" className="h-[85%] w-auto" aria-hidden>
      <rect x="44" y="14" width="112" height="146" rx="6" fill="var(--paper)" stroke="var(--line-strong)" />
      <rect x="58" y="28" width="44" height="7" rx="2" fill="var(--forest)" />
      <rect x="54" y="78" width="92" height="22" rx="4" fill="var(--yellow-soft)" />
      <rect x="54" y="118" width="92" height="12" rx="4" fill="var(--yellow-soft)" />
      {lines.map((w, i) => (w ? <rect key={i} x="58" y={46 + i * 10} width={w * 0.9} height="4" rx="2" fill="var(--line-strong)" /> : null))}
      <circle cx="160" cy="89" r="11" fill="var(--yellow-deep)" />
      <path d="M160 83v7m0 4v.5" stroke="var(--forest)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="160" cy="124" r="9" fill="var(--green)" />
      <path d="m156 124 3 3 5-6" fill="none" stroke="var(--paper)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A month from move-in day: the 30 days you have to challenge the initial rent, the last one marked. */
function DeadlineGraphic() {
  return (
    <svg viewBox="0 0 220 160" className="h-[85%] w-auto" aria-hidden>
      <rect x="10" y="8" width="200" height="148" rx="10" fill="var(--paper)" stroke="var(--line-strong)" />
      <rect x="10" y="8" width="200" height="26" rx="10" fill="var(--forest)" />
      <rect x="10" y="24" width="200" height="10" fill="var(--forest)" />
      {Array.from({ length: 35 }, (_, i) => {
        const day = i - 1; // the month starts on a Tuesday: move-in is day 1
        const x = 22 + (i % 7) * 27;
        const y = 44 + Math.floor(i / 7) * 22;
        if (day < 1 || day > 31) return null;
        const inside = day <= 30;
        return day === 30 ? (
          <circle key={i} cx={x + 8} cy={y + 7} r="10" fill="var(--yellow-deep)" />
        ) : (
          <rect key={i} x={x} y={y} width="16" height="14" rx="3" fill={day === 1 ? "var(--green)" : inside ? "var(--green-soft)" : "var(--surface)"} />
        );
      })}
    </svg>
  );
}
