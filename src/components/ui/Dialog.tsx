"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

export function Dialog({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Close on backdrop only if the press also started there (a text-selection drag ending outside must not close).
  const downOnBackdrop = useRef(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    // Native modal dialog: Escape, focus trap and focus return to the opener come from showModal()/close().
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={(e) => (downOnBackdrop.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) e.currentTarget.close();
        downOnBackdrop.current = false;
      }}
      className={[
        "m-0 mt-auto max-h-[92dvh] w-full max-w-full overflow-y-auto overscroll-contain bg-paper p-0 text-ink",
        "rounded-t-sheet shadow-float backdrop:bg-ink/45",
        "lg:m-auto lg:w-[calc(100%-32px)] lg:max-w-[560px] lg:rounded-[24px]",
        "transition-[translate,opacity] duration-200 ease-out starting:translate-y-6 starting:opacity-0",
      ].join(" ")}
    >
      <div className="px-5 pt-2 pb-[max(24px,env(safe-area-inset-bottom))] lg:p-8">
        <div className="mx-auto mb-4 h-[5px] w-9 rounded-full bg-line-strong lg:hidden" aria-hidden />
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="t-dialog-title pt-1.5">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Schliessen"
            onClick={() => ref.current?.close()}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-ink transition-transform duration-100 ease-out hover:bg-line motion-safe:active:scale-[0.94]"
          >
            <X size={20} strokeWidth={2} aria-hidden />
          </button>
        </div>
        <div className="t-body mt-4 text-ink-2">{children}</div>
      </div>
    </dialog>
  );
}
