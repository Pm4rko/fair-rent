import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { ShareButton } from "./ShareButton";

const columns: { title: string; links: { label: string; href: string }[]; share?: boolean }[] = [
  {
    title: "Unterstützung",
    links: [
      { label: "Miete teilen", href: "/miete-teilen" },
      { label: "Mietrecht-Hilfe", href: "/hilfe" },
      { label: "Beratungsstellen", href: "/beratung" },
    ],
    share: true,
  },
  {
    title: "FairRent",
    links: [
      { label: "Über uns", href: "/ueber-uns" },
      { label: "Spenden", href: "/spenden" },
      { label: "Quellen", href: "/quellen" },
    ],
  },
  {
    title: "Rechtliches",
    links: [
      { label: "Nutzungsbedingungen", href: "/nutzungsbedingungen" },
      { label: "Datenschutzerklärung", href: "/datenschutz" },
      { label: "Cookie-Einstellungen", href: "/cookies" },
    ],
  },
];

// Ink on brand green is 5.5:1; lighter ink (opacity, ink-2) would drop below AA, so hierarchy comes from weight and size.
const linkCls = "inline-flex min-h-11 items-center text-[15px]/5 text-ink";

/** The page ends on brand green: two link columns (the tools are in the main nav), then the mark, the disclaimer and the data sources. */
export function Footer() {
  return (
    <footer className="bg-green text-ink">
      <div className="mx-auto w-full max-w-(--page) px-4 pt-10 pb-8 lg:px-8 lg:pt-16 lg:pb-10">
        <div className="grid gap-8 sm:grid-cols-3 lg:max-w-[960px] lg:gap-16">
          {columns.map((c) => (
            <section key={c.title} aria-labelledby={`footer-${c.title}`}>
              <h2 id={`footer-${c.title}`} className="text-base/6 font-bold text-ink">
                {c.title}
              </h2>
              <ul className="mt-2 flex flex-col lg:mt-3">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkCls}>
                      <span className="word-draw">{l.label}</span>
                    </Link>
                  </li>
                ))}
                {c.share && (
                  <li>
                    <ShareButton className={`${linkCls} cursor-pointer`} />
                  </li>
                )}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-ink/20 pt-6 lg:mt-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <BrandMark size={44} tile className="shrink-0" />
            <div>
              <p className="t-body-s font-semibold text-ink">FairRent ersetzt keine Rechtsberatung.</p>
              <p className="t-caption mt-0.5 text-ink">© 2026 FairRent</p>
            </div>
          </div>
          <p className="t-caption text-ink">Mietpreise: BFS, Strukturerhebung 2024 · Kantonsgrenzen: © swisstopo</p>
        </div>
      </div>
    </footer>
  );
}
