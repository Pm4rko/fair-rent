"use client";

import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { useExpertDialog } from "./ExpertDialog";

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "FairRent",
    links: [
      { label: "Miete vergleichen", href: "/vergleich" },
      { label: "Vertrag prüfen", href: "/vertrag" },
      { label: "Anfangsmiete anfechten", href: "/anfechtung" },
    ],
  },
  {
    title: "Unterstützung",
    links: [
      { label: "Miete teilen", href: "/miete-teilen" },
      { label: "Wichtig zu wissen", href: "/hilfe" },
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

const linkCls = "inline-flex min-h-11 items-center text-[15px]/5 text-bg/80 transition-colors duration-150 hover:text-bg";

/** The page ends on the brand's one colour field: three link columns, then the mark, the disclaimer and the data sources. */
export function Footer() {
  const { open } = useExpertDialog();
  return (
    <footer className="bg-forest text-bg">
      <div className="mx-auto w-full max-w-[1344px] px-4 pt-10 pb-8 lg:px-8 lg:pt-16 lg:pb-10">
        <div className="grid gap-8 sm:grid-cols-3 lg:gap-16">
          {columns.map((c) => (
            <section key={c.title} aria-labelledby={`footer-${c.title}`}>
              <h2 id={`footer-${c.title}`} className="text-base/6 font-semibold text-bg">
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
                {c.title === "Unterstützung" && (
                  <li>
                    <button type="button" onClick={() => open()} className={linkCls}>
                      <span className="word-draw">Fachperson fragen</span>
                    </button>
                  </li>
                )}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-bg/15 pt-6 lg:mt-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-bg" aria-hidden>
              <BrandMark size={28} />
            </span>
            <div>
              <p className="t-body-s text-bg/90">FairRent ersetzt keine Rechtsberatung.</p>
              <p className="t-caption mt-0.5 text-bg/75">© 2026 FairRent · Schulprojekt M245</p>
            </div>
          </div>
          <p className="t-caption text-bg/75">Mietpreise: BFS, Strukturerhebung 2024 · Kantonsgrenzen: © swisstopo</p>
        </div>
      </div>
    </footer>
  );
}
