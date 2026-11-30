"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { checkDeposit } from "@/domain/contract/rules";
import { formatChf } from "@/domain/money";
import styles from "./LetterDialog.module.css";

// shortcut: deposit and rent are the sample contract's § 6 / § 4 values; a real analyzer must extract them.
const DEPOSIT = 8600;
const NET_RENT = 2150;
const chf = (n: number) => `${formatChf(n)}.–`;

export function depositLetter(): string {
  const { max } = checkDeposit(DEPOSIT, NET_RENT);
  return [
    "Sehr geehrte Damen und Herren",
    `Gemäss § 6 unseres Mietvertrags habe ich ein Depot von ${chf(DEPOSIT)} geleistet. Nach Art. 257e Abs. 2 OR sind höchstens drei Monatszinse erlaubt, also ${chf(max)}.`,
    `Bitte passen Sie das Depot an und überweisen Sie mir ${chf(DEPOSIT - max)}.`,
    "Freundliche Grüsse\n[Dein Name]",
  ].join("\n\n");
}

export function LetterDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const letterRef = useRef<HTMLDivElement>(null);
  const [copy, setCopy] = useState<"idle" | "done" | "manual">("idle");
  const text = depositLetter();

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
      title="Musterbrief an die Verwaltung"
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
