"use client";

import { useState } from "react";
import { ArrowDown, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { IconTile } from "@/components/ui/IconTile";
import { useSignedIn } from "@/lib/use-signed-in";
import { ShareRentForm } from "./ShareRentForm";

/**
 * «Miete teilen» as an action of its own at the top of «Miete vergleichen»: one button opens the form in a dialog;
 * whoever does not want to share scrolls on to the comparison below.
 */
export function ShareRentAction({ formId }: { formId: string }) {
  const [open, setOpen] = useState(false);
  const { signedIn } = useSignedIn();
  return (
    // An aside with a strong line, not a heading: it sits above the page's h1 and must not outrank it.
    <aside aria-labelledby="teilen-title" className="flex flex-col gap-5 rounded-card bg-green-soft p-5 lg:flex-row lg:items-center lg:gap-8 lg:px-8 lg:py-6">
      <IconTile icon={HeartHandshake} tone="yellow" size={48} />
      <div className="flex-1">
        <p id="teilen-title" className="t-h3">
          Hilf anderen Mietenden: Teile deine Miete
        </p>
        <p className="t-body-s mt-1 max-w-[60ch] text-ink-2">
          Anonym und in einer Minute. So zeigt FairRent bald, was heute bezahlt wird, nicht nur die Zahlen von 2024.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:shrink-0">
        <Button variant="primary" onClick={() => setOpen(true)}>
          Miete teilen
        </Button>
        <Button variant="ghost" href={`#${formId}`}>
          <ArrowDown size={18} aria-hidden />
          Zuerst vergleichen
        </Button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Miete anonym teilen">
        {signedIn ? (
          <ShareRentForm />
        ) : (
          <div className="flex flex-col gap-4">
            <p>
              Damit jede Miete nur einmal pro Jahr zählt, brauchst du ein Konto. Gespeichert wird die Miete trotzdem ohne Bezug
              zu dir.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" href="/registrieren?zurueck=/miete-teilen">
                Konto erstellen
              </Button>
              <Button variant="secondary" href="/anmelden?zurueck=/miete-teilen">
                Anmelden
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </aside>
  );
}
