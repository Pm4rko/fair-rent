import { Notice } from "@/components/ui/Notice";
import { PREVIEW_NOTE } from "@/lib/preview";

/** Shown instead of account forms in the static preview. */
export function PreviewUnavailable() {
  return (
    <Notice tone="hinweis" title="Konto in der Vorschau">
      {PREVIEW_NOTE}
    </Notice>
  );
}
