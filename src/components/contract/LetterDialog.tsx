"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import styles from "./LetterDialog.module.css";

export function LetterDialog({ text, open, onClose, title = "Musterbrief an die Verwaltung" }: { text: string; open: boolean; onClose: () => void; title?: string }) {
  const letterRef = useRef<HTMLDivElement>(null);
  const [copy, setCopy] = useState<"idle" | "done" | "manual">("idle");

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("done");
    } catch {
      // No clipboard (insecure context, denied permission): select the text so Ctrl+C / long-press works.
      if (letterRef.current) window.getSelection()?.selectAllChildren(letterRef.current);
      setCopy("manual");
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        setCopy("idle");
        onClose();
      }}
      title={title}
    >
      <div
        ref={letterRef}
        data-print
        className={`${styles.letter} rounded-[16px] bg-surface p-4 whitespace-pre-line text-ink-2 lg:p-5`}
      >
        {text}
      </div>
      <div className="mt-4 flex flex-col gap-3">
        <Button variant="primary" onClick={() => window.print()} className="w-full">
          Als PDF teilen
        </Button>
        <Button variant="secondary" onClick={copyText} className="w-full">
          {copy === "done" && <Check size={18} strokeWidth={2.5} aria-hidden />}
          {copy === "done" ? "Kopiert" : "Text kopieren"}
        </Button>
        <p aria-live="polite" className="t-body-s text-center text-muted empty:hidden">
          {copy === "done" && "Der Brief ist in der Zwischenablage."}
          {copy === "manual" && "Kopieren ging nicht automatisch – der Text ist markiert, kopiere ihn von Hand."}
        </p>
      </div>
    </Dialog>
  );
}
