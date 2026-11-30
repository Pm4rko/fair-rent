"use client";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export function NettomieteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Was ist die Nettomiete?">
      <p>
        Die Nettomiete ist der Betrag für die Wohnung selbst – ohne Nebenkosten wie Heizung, Warmwasser oder Hauswart.
        Du findest sie im Mietvertrag, meist auf der ersten Seite.
      </p>
      <Button variant="primary" onClick={onClose} className="mt-6 w-full">
        Verstanden
      </Button>
    </Dialog>
  );
}
