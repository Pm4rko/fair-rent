"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { LawLink } from "@/components/LawLink";
import { Dialog } from "@/components/ui/Dialog";
import { ListRow } from "@/components/ui/ListRow";
import { assessChallenge } from "@/domain/challenge/assess";
import { formatChf } from "@/domain/money";

type Props = { netRent: number; previousRent: number | null; hardship: boolean | null };

/** What to bring to the Schlichtungsverhandlung and what to say, built from the facts of this challenge. */
export function HearingChecklist({ netRent, previousRent, hardship }: Props) {
  const [open, setOpen] = useState(false);
  const a = assessChallenge({ netRent, previousRent, hardship });

  const bring = [
    "Die Vorladung der Schlichtungsbehörde",
    "Eine Kopie deines Gesuchs",
    "Den Mietvertrag",
    "Das amtliche Formular zum Anfangsmietzins, falls du eines bekommen hast",
    "Belege für deine Gründe, z. B. Wohnungsinserate aus der Umgebung oder Nachweise zur Wohnungssuche",
    "Einen Ausweis",
  ];
  const say = [
    `Wann du eingezogen bist und dass du die Anfangsmiete von ${formatChf(netRent)} anfechtest.`,
    a.increaseChf !== null && a.increasePct !== null && a.increaseChf > 0
      ? `Dass die Vormiete ${formatChf(previousRent!)} betrug und die Miete damit um ${a.increasePct} % gestiegen ist.`
      : "Warum du die Miete für zu hoch hältst, zum Beispiel im Vergleich mit ähnlichen Wohnungen.",
    hardship ? "Warum du den Vertrag unterschreiben musstest: deine Notlage oder der Wohnungsmangel am Ort." : null,
    "Welche Miete du für angemessen hältst. Eine konkrete Zahl hilft beim Verhandeln.",
    "Ob du für eine Einigung offen bist. Du musst keinem Vorschlag zustimmen.",
  ].filter((s): s is string => s !== null);

  return (
    <>
      <ListRow icon={FileText} title="Checkliste für die Verhandlung" subtitle="Was du mitnehmen und sagen kannst" onClick={() => setOpen(true)} />
      <Dialog open={open} onClose={() => setOpen(false)} title="Checkliste für die Verhandlung">
        <div className="flex flex-col gap-6 text-ink">
          <section aria-labelledby="mitnehmen">
            <h3 id="mitnehmen" className="font-semibold">Mitnehmen</h3>
            <ul className="mt-2 flex flex-col gap-1">
              {bring.map((b) => (
                <li key={b}>
                  {/* Ticking is for the moment only: nothing is stored. */}
                  <label className="flex min-h-11 items-start gap-3 py-1.5">
                    <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--ink)]" />
                    <span className="t-body-s text-ink-2">{b}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="sagen">
            <h3 id="sagen" className="font-semibold">Das kannst du sagen</h3>
            <ol className="t-body-s mt-2 flex list-decimal flex-col gap-2 pl-5 text-ink-2">
              {say.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="ablauf" className="rounded-[14px] bg-surface p-4">
            <h3 id="ablauf" className="font-semibold">Gut zu wissen</h3>
            <ul className="t-body-s mt-2 flex flex-col gap-2 text-ink-2">
              <li>Du musst in der Regel selbst erscheinen. Eine Vertrauensperson oder eine Fachperson darf dich begleiten (Art. 204 ZPO).</li>
              <li>Das Verfahren kostet dich nichts (Art. 113 ZPO).</li>
              <li>
                Einigt ihr euch nicht, kann die Behörde einen Urteilsvorschlag machen. Lehnt ihn niemand innert 20 Tagen ab, gilt er
                (Art. 210 und 211 ZPO).
              </li>
              <li>
                Eine Kündigung als Antwort auf deine Anfechtung kannst du anfechten (<LawLink article="Art. 271a OR" />).
              </li>
            </ul>
          </section>
        </div>
      </Dialog>
    </>
  );
}
