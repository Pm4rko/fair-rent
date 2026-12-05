import type { Metadata } from "next";
import { headers } from "next/headers";
import { EyeOff, Scale, Users } from "lucide-react";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { Button } from "@/components/ui/Button";
import { PreviewUnavailable } from "@/components/account/PreviewUnavailable";
import { IS_PREVIEW } from "@/lib/preview";
import { ShareRentForm } from "@/components/account/ShareRentForm";
import { auth } from "@/server/auth";
import { hasSharedThisYear, MIN_GROUP } from "@/server/community";

export const metadata: Metadata = { title: "Miete teilen – FairRent" };

const points = [
  { Icon: EyeOff, title: "Anonym", text: "Wir speichern Kanton, Zimmer, Nettomiete, das Jahr des Mietbeginns und, wenn du willst, ein paar Details. Nie mit deinem Konto verknüpft." },
  { Icon: Users, title: `Erst ab ${MIN_GROUP} Mieten sichtbar`, text: "Werte erscheinen auf der Karte nur zusammengefasst und erst, wenn genug Mieten pro Kanton und Zimmerzahl da sind." },
  { Icon: Scale, title: "Ergänzt die Statistik", text: "Die BFS-Zahlen zeigen bestehende Mietverhältnisse. Geteilte Mieten zeigen, was heute bezahlt wird." },
];

export default async function MieteTeilen() {
  const session = IS_PREVIEW ? null : await auth.api.getSession({ headers: await headers() });
  const shared = session ? await hasSharedThisYear(session.user.id) : false;
  return (
    <PageTransition>
      <div className={frame}>
        <div className="mx-auto max-w-[760px]">
          <h1 className="t-h1">Miete teilen</h1>
          <p className="t-body-l mt-3 text-ink-2">Hilf anderen Mietenden: Teile deine Miete anonym, damit Vergleiche ehrlicher werden.</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-3">
            {points.map(({ Icon, title, text }) => (
              <li key={title} className="flex flex-col gap-2">
                <Icon size={22} className="text-ink" aria-hidden />
                <p className="text-base/6 font-semibold text-ink">{title}</p>
                <p className="t-body-s text-ink-2">{text}</p>
              </li>
            ))}
          </ul>
          <section aria-label="Formular" className="mt-10 rounded-card border border-line bg-paper p-5 lg:p-7">
            {IS_PREVIEW ? (
              <PreviewUnavailable />
            ) : session ? (
              <ShareRentForm alreadyShared={shared} />
            ) : (
              <div className="flex flex-col gap-4">
                <p className="t-body">
                  Damit jede Person nur einmal pro Jahr zählt, brauchst du ein Konto. Deine Miete wird trotzdem ohne Bezug zu dir
                  gespeichert.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary" href="/registrieren?zurueck=/miete-teilen">Konto erstellen</Button>
                  <Button variant="secondary" href="/anmelden?zurueck=/miete-teilen">Anmelden</Button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
