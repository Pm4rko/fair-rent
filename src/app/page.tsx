import Link from "next/link";
import { ArrowRight, HeartHandshake } from "lucide-react";
import type { ReactNode } from "react";
import { FlatHero } from "@/components/home/FlatHero";
import { RentExplorer } from "@/components/home/RentExplorer";
import { QuickRentForm } from "@/components/rent/RentForm";
import { TrafficScale } from "@/components/rent/TrafficScale";
import { PageTransition } from "@/components/motion/PageTransition";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { articles, type Article } from "@/content/articles";

const wrap = "mx-auto w-full max-w-(--page) px-4 lg:px-8";

export default function StartPage() {
  return (
    <PageTransition>
      <FlatHero>
        <h1 id="hero" className="text-[44px]/[48px] font-bold tracking-[-0.035em] lg:text-[80px]/[80px] min-[1800px]:text-[96px]/[96px]">
          Ist deine Miete{" "}
          {/* a highlighter stroke over the lower part of the word only, so it never covers the line above */}
          <mark className="bg-transparent bg-[linear-gradient(transparent_22%,var(--yellow)_22%,var(--yellow)_92%,transparent_92%)] px-[0.06em] text-ink">fair?</mark>
        </h1>
        <p className="mt-5 max-w-[440px] text-lg/7">Gib Zimmer und Nettomiete ein. Auf der Karte siehst du dann, wie deine Miete in jedem Kanton dasteht.</p>
        <div className="mt-8">
          <QuickRentForm />
        </div>
      </FlatHero>

      {/* The story: three places where tenants lose money, each with the fix right next to it. */}
      <section aria-labelledby="story" className={cn(wrap, "py-16 lg:py-28")}>
        <h2 id="story" className="max-w-[16ch] text-[34px]/[38px] font-bold tracking-[-0.03em] lg:text-[56px]/[58px]">
          Wo es oft hakt und wie du es löst.
        </h2>
        <div className="mt-12 flex flex-col gap-16 lg:mt-20 lg:gap-28">
          <Story
            eyebrow="Die Miete"
            title="Zu hoch? Das sieht man ihr nicht an."
            problem="Mieten unterscheiden sich stark von Kanton zu Kanton. Ohne Vergleich weisst du nicht, ob deine üblich ist."
            fix="Wir legen deine Nettomiete neben den Durchschnitt deines Kantons und zeigen dir auf einer Ampel, wo du stehst."
            tint="bg-green-soft"
            visual={
              <div className="w-full rounded-card bg-paper p-5 shadow-hover lg:p-7" aria-hidden>
                <p className="t-meta">Beispiel · 3 Zimmer, Kanton Zürich</p>
                <TrafficScale rent={2150} avg={1732} className="mt-4" />
              </div>
            }
          />
          {/* Right under the rent story: what flats cost, so the story needs no link to it. */}
          <section aria-labelledby="mieten-titel" id="mieten" className="scroll-mt-24">
            <h3 id="mieten-titel" className="text-[28px]/[32px] font-bold tracking-[-0.025em] lg:text-[40px]/[44px]">
              Was Wohnungen kosten
            </h3>
            <p className="mt-3 max-w-[56ch] text-lg/7 text-ink-2">Durchschnittliche Nettomiete nach Kanton. Wähle die Zimmerzahl und öffne einen Kanton für alle Zahlen.</p>
            <div className="mt-6 rounded-[28px] border border-line bg-paper px-3 py-5 lg:mt-10 lg:p-10">
              <RentExplorer />
            </div>
          </section>
          <Story
            eyebrow="Der Vertrag"
            title="Manche Klauseln gelten nicht, auch wenn du unterschrieben hast."
            problem="Ein Mietvertrag kann Bestimmungen enthalten, die vor dem Mietrecht nicht standhalten. Wer sie nicht kennt, hält sich trotzdem daran."
            fix="Lade deinen Vertrag hoch: Wir markieren auffällige Klauseln und erklären sie in einfacher Sprache. Die Prüfung ist gratis."
            href="/vertrag"
            cta="Vertrag prüfen"
            tint="bg-yellow-soft"
            visual={<ContractGraphic />}
            flip
          />
          <Story
            eyebrow="Die Frist"
            title="Nach dem Einzug bleiben dir 30 Tage."
            problem="Eine missbräuchliche Anfangsmiete kannst du innert 30 Tagen nach Übernahme der Wohnung anfechten (Art. 270 OR). Danach ist es zu spät."
            fix="Wir prüfen mit dir, ob sich eine Anfechtung lohnt, und bereiten das Gesuch an die Schlichtungsbehörde vor. Das Verfahren dort ist kostenlos."
            href="/anfechtung"
            cta="Anfangsmiete anfechten"
            tint="bg-green-soft"
            visual={<DeadlineGraphic />}
          />
        </div>
      </section>

      <section aria-labelledby="wissen" className={cn(wrap, "py-16 lg:py-24")}>
        <h2 id="wissen" className="t-h2">
          Mietrecht einfach erklärt
        </h2>
        <p className="mt-3 max-w-[56ch] text-lg/7 text-ink-2">Die häufigsten Fragen rund ums Mieten, kurz beantwortet und mit dem passenden Gesetzesartikel.</p>
        {/* The two most asked topics as wide tiles, the rest in a row of four: no empty cell at any width. */}
        <ul className="mt-8 grid grid-cols-2 gap-3 lg:mt-12 lg:grid-cols-4 lg:gap-5">
          {articles.map((a, i) => (
            <li key={a.slug} className={cn(i < 2 && "col-span-2")}>
              <TopicTile article={a} big={i < 2} />
            </li>
          ))}
        </ul>
      </section>

      {/* Free for everyone, paid only where a person works (Mappe, Finanzierung): donations get their own place. */}
      <section aria-labelledby="spenden" className={cn(wrap, "pb-16 lg:pb-24")}>
        <div className="flex flex-col gap-6 rounded-[28px] bg-yellow-soft p-6 lg:flex-row lg:items-center lg:gap-12 lg:p-12">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-paper text-green-ink lg:size-20" aria-hidden>
            <HeartHandshake size={36} strokeWidth={1.75} />
          </span>
          <div className="flex-1">
            <h2 id="spenden" className="t-h2">
              FairRent bleibt gratis
            </h2>
            <p className="mt-3 max-w-[60ch] text-lg/7 text-ink-2">
              Vergleich, Vertragsprüfung und Mietrecht-Hilfe kosten dich nichts. Hat FairRent dir geholfen, hilft eine Spende,
              dass es so bleibt.
            </p>
          </div>
          <Button variant="primary" arrow href="/spenden" className="w-full lg:w-auto">
            Jetzt spenden
          </Button>
        </div>
      </section>
    </PageTransition>
  );
}

type StoryProps = { eyebrow: string; title: string; problem: string; fix: string; href?: string; cta?: string; tint: string; visual: ReactNode; flip?: boolean };

/** One problem and its fix: words on one side, a large picture on the other; every second row is mirrored on desktop. */
function Story({ eyebrow, title, problem, fix, href, cta, tint, visual, flip }: StoryProps) {
  return (
    <article className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
      <div className={cn("flex min-h-[300px] items-center justify-center rounded-[28px] p-6 lg:min-h-[440px] lg:p-12", tint, flip && "lg:order-2")}>{visual}</div>
      <div>
        <p className="t-meta">{eyebrow}</p>
        <h3 className="mt-2 text-[28px]/[32px] font-bold tracking-[-0.025em] lg:text-[40px]/[44px]">{title}</h3>
        <p className="mt-4 text-lg/7 text-ink-2">{problem}</p>
        <div className="mt-6 border-l-4 border-green pl-5">
          <p className="font-bold">So löst du es</p>
          <p className="mt-1 text-lg/7">{fix}</p>
        </div>
        {href && (
          <Link href={href} className="group mt-6 inline-flex min-h-11 items-center gap-2 text-lg/7 font-bold text-green-ink">
            <span className="word-draw">{cta}</span>
            <ArrowRight size={20} className="nudge" aria-hidden />
          </Link>
        )}
      </div>
    </article>
  );
}

/** One topic of the tenancy-law articles: a tinted picture field with the topic's icon, then title and teaser. */
function TopicTile({ article: a, big }: { article: Article; big?: boolean }) {
  const Icon = a.icon;
  const live = a.status === "live";
  const body = (
    <>
      <span className={cn("grid place-items-center rounded-[14px]", big ? "h-40 lg:h-48" : "h-24 lg:h-28", live ? (big ? "bg-yellow-soft" : "bg-green-soft") : "bg-surface")}>
        <Icon size={big ? 56 : 36} strokeWidth={1.5} className={live ? "text-ink" : "text-muted"} aria-hidden />
      </span>
      <span className="mt-4 flex items-start justify-between gap-2">
        <span>
          <span className={cn("block font-semibold", big ? "text-xl/7" : "text-base/6", !live && "text-muted")}>{a.title}</span>
          <span className="t-body-s mt-1 block text-ink-2">{live ? a.teaser : "Folgt bald"}</span>
        </span>
        {live && <ArrowRight size={18} className="nudge mt-1 shrink-0" aria-hidden />}
      </span>
    </>
  );
  const box = "flex h-full flex-col rounded-card border border-line bg-paper p-3 lg:p-4";
  return live ? (
    <Link href={`/hilfe/${a.slug}`} className={cn(box, "group lift")}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

/** A contract page with two clauses marked: what the check does. */
function ContractGraphic() {
  const lines = [70, 92, 84, 0, 64, 90, 78, 0, 88, 58];
  return (
    <svg viewBox="0 0 200 170" className="h-auto w-full max-w-[360px]" aria-hidden>
      <rect x="44" y="14" width="112" height="146" rx="6" fill="var(--paper)" stroke="var(--line-strong)" />
      <rect x="58" y="28" width="44" height="7" rx="2" fill="var(--ink)" />
      <rect x="54" y="78" width="92" height="22" rx="4" fill="var(--yellow)" />
      <rect x="54" y="118" width="92" height="12" rx="4" fill="var(--yellow)" />
      {lines.map((w, i) => (w ? <rect key={i} x="58" y={46 + i * 10} width={w * 0.9} height="4" rx="2" fill="var(--line-strong)" /> : null))}
      <circle cx="162" cy="89" r="11" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="2" />
      <path d="M162 83v7m0 4v.5" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="162" cy="124" r="10" fill="var(--green)" />
      <path d="m157.5 124 3 3 5.5-6" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A month from move-in day: the 30 days you have to challenge the initial rent, the last one marked. */
function DeadlineGraphic() {
  return (
    <svg viewBox="0 0 220 160" className="h-auto w-full max-w-[400px]" aria-hidden>
      <rect x="10" y="8" width="200" height="148" rx="10" fill="var(--paper)" stroke="var(--line-strong)" />
      <path d="M10 18a10 10 0 0 1 10-10h180a10 10 0 0 1 10 10v16H10z" fill="var(--ink)" />
      {Array.from({ length: 35 }, (_, i) => {
        const day = i - 1; // the month starts on a Tuesday: move-in is day 1
        const x = 22 + (i % 7) * 27;
        const y = 44 + Math.floor(i / 7) * 22;
        if (day < 1 || day > 31) return null;
        return day === 30 ? (
          <circle key={i} cx={x + 8} cy={y + 7} r="10" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="2" />
        ) : (
          <rect key={i} x={x} y={y} width="16" height="14" rx="3" fill={day === 1 ? "var(--green)" : day < 30 ? "var(--green-soft)" : "var(--surface)"} />
        );
      })}
    </svg>
  );
}
