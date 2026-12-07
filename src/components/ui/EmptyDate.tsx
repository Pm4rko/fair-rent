import { cn } from "./cn";

/**
 * Date inputs take no placeholder (iOS shows nothing, Chrome «tt.mm.jjjj»). Rendered right after an empty one, which
 * carries `peer` and `data-empty`; hidden while it is focused, so the native editing shows.
 */
export function EmptyDate({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute text-muted peer-focus:hidden", className)}>
      TT.MM.JJJJ
    </span>
  );
}
