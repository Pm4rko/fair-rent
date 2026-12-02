"use client";

import { createContext, useCallback, useContext, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/Notice";
import { services } from "@/services";
import { prices } from "@/services/types";
import { formatDateCh, type IsoDate } from "@/domain/date";
import { formatChfDash } from "@/domain/money";

/** Promise shown wherever an expert is offered; the exact date comes from expertReview.request (answerBy). */
export const EXPERT_ANSWER_TIME = "Antwort innert 2 Werktagen";

type Topic = "vertrag" | "anfechtung" | "allgemein";
type Ctx = { open: (topic?: Topic) => void };

const ExpertDialogContext = createContext<Ctx | null>(null);

export function useExpertDialog(): Ctx {
  const ctx = useContext(ExpertDialogContext);
  if (!ctx) throw new Error("useExpertDialog must be used inside <ExpertDialogProvider>");
  return ctx;
}

/** One expert dialog for the whole app; `n` remounts the form so every opening starts fresh. */
export function ExpertDialogProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<{ open: boolean; topic: Topic; n: number }>({ open: false, topic: "allgemein", n: 0 });
  const open = useCallback((topic: Topic = "allgemein") => setReq((r) => ({ open: true, topic, n: r.n + 1 })), []);
  const close = useCallback(() => setReq((r) => ({ ...r, open: false })), []);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <ExpertDialogContext.Provider value={value}>
      {children}
      <Dialog open={req.open} onClose={close} title="Von Fachperson bestätigen lassen">
        <ExpertForm key={req.n} topic={req.topic} onCancel={close} />
      </Dialog>
    </ExpertDialogContext.Provider>
  );
}

const facts = [
  EXPERT_ANSWER_TIME,
  `Preis: ${formatChfDash(prices.expertAddon)} – verrechnet wird erst, wenn die Fachperson den Auftrag bestätigt.`,
  "Gratis-Alternative: Mieterverband (für Mitglieder)",
];

function ExpertForm({ topic, onCancel }: { topic: Topic; onCancel: () => void }) {
  const messageId = useId();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [answerBy, setAnswerBy] = useState<IsoDate | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFailed(false);
    try {
      const res = await services.expertReview.request({ topic, message: message.trim() || undefined });
      setAnswerBy(res.answerBy);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  // Live region stays mounted across states so the success notice is announced when it replaces the form.
  return (
    <div aria-live="polite">
      {answerBy ? (
        <Notice tone="erfolg">Anfrage gesendet – Antwort bis {formatDateCh(answerBy)}</Notice>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-5">
          <p>Eine Mietrechts-Fachperson prüft die KI-Einschätzung und bestätigt oder korrigiert sie – mit kurzer Begründung.</p>
          <ul className="flex flex-col gap-3">
            {facts.map((f) => (
              <li key={f} className="flex gap-3">
                <CircleCheck size={20} className="mt-0.5 shrink-0 text-green-ink" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2">
            <label htmlFor={messageId} className="text-sm/5 font-semibold text-ink">
              Worum geht es? <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id={messageId}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="t-body w-full resize-y rounded-input border border-line-strong bg-paper px-4 py-3 text-ink transition-colors duration-100 hover:border-forest focus:border-green focus:ring-4 focus:ring-green/15 focus:outline-none"
            />
          </div>
          {services.expertReview.isSimulated && <Notice tone="demo">Testmodus – es wird nichts gesendet.</Notice>}
          {failed && (
            <p role="alert" className="t-body-s text-bad">
              Die Anfrage konnte nicht gesendet werden. Bitte versuche es nochmals.
            </p>
          )}
          <div className="flex flex-col gap-1">
            <Button type="submit" variant="primary" arrow={!busy} disabled={busy} className="w-full">
              {busy ? "Wird gesendet …" : "Anfrage senden"}
            </Button>
            <Button variant="ghost" onClick={onCancel} className="w-full">
              Abbrechen
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
