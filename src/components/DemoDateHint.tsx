import { cn } from "@/components/ui/cn";
import { formatDateCh } from "@/domain/date";
import { services } from "@/services";

/** Next to every deadline while the clock is the fixed demo date, so nobody mistakes it for their real deadline. */
export function DemoDateHint({ className }: { className?: string }) {
  if (!services.clock.isSimulated) return null;
  return (
    <p className={cn("t-body-s text-muted", className)}>
      Beispieldatum: heute = {formatDateCh(services.clock.today())} – für deine echte Frist zählt das heutige Datum.
    </p>
  );
}
