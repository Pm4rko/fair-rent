"use client";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

const points = [
  "Wir vergleichen deine Nettomiete mit dem Durchschnitt für die gleiche Zimmerzahl in jedem Kanton – genauer, wenn du Wohnfläche und Mietbeginn angibst.",
  "Daten: Bundesamt für Statistik (BFS), Strukturerhebung 2024 – monatlicher Nettomietzins aller bewohnten Miet- und Genossenschaftswohnungen.",
  "Halbe Zimmer liegen zwischen zwei Klassen: 3½ Zimmer = Mittel aus 3 und 4 Zimmern, «5+» = Mittel aus 5 und 6 oder mehr.",
  "Mit Wohnfläche passen wir den Durchschnitt deiner Zimmerzahl an deine Fläche an: Mehr Fläche als typisch für diese Zimmerzahl macht die Miete höher, weniger macht sie tiefer. 10 % mehr Fläche ergibt rund 6 % mehr Miete, wie in den Mietpreismodellen der Schweiz.",
  "Mit Mietbeginn berücksichtigen wir, wie lange du schon dort wohnst: Neue Mietverträge und Neubauten sind im Schnitt teurer, sehr alte Verträge günstiger. Den Unterschied veröffentlicht das BFS je Kanton.",
  "Bis 10 % über dem Durchschnitt gilt als üblich, bis 25 % als eher hoch, darüber als deutlich höher.",
  "Ohne Mietbeginn liegen neue Mietverträge meist über diesen Durchschnitten. Der Vergleich ist eine Orientierung, kein rechtlicher Beweis.",
];

export function MitteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="So berechnen wir den Vergleich">
      <ul className="flex flex-col gap-4">
        {points.map((p) => (
          <li key={p} className="flex gap-3">
            <Check size={20} strokeWidth={2.25} className="mt-0.5 shrink-0 text-ok" aria-hidden />
            {p}
          </li>
        ))}
      </ul>
      <Button variant="primary" onClick={onClose} className="mt-6 w-full">
        Verstanden
      </Button>
    </Dialog>
  );
}
