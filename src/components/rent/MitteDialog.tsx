"use client";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { services } from "@/services";

// The demo compares by region and rooms only, so the PNG's «ähnlicher Fläche» is left out.
const points = [
  "Vergleich mit Wohnungen in derselben Region und gleicher Zimmerzahl (± ½ Zimmer).",
  "Die «Mitte» (Fachwort: Median): Die Hälfte zahlt weniger, die andere Hälfte mehr.",
  services.rentData.isSimulated
    ? "Daten: Beispieldaten im Testmodus – keine echten Mietpreise."
    : "Daten: öffentliche Mietpreisstatistiken und Inserate.",
  "Eine Orientierung, kein rechtlicher Beweis.",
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
