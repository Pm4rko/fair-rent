"use client";

import { createContext, useCallback, useContext, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { services } from "@/services";
import { prices, REDUCED_FOR } from "@/services/types";
import { formatChfDash } from "@/domain/money";

/** Shown wherever an expert is offered. No answer time: the prototype has no experts yet and promises none. */
export const EXPERT_PRICE = `${formatChfDash(prices.expert)}, reduziert ${formatChfDash(prices.expertReduced)}`;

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
      <Dialog open={req.open} onClose={close} title="Fachperson fragen">
        <ExpertForm key={req.n} topic={req.topic} onCancel={close} />
      </Dialog>
    </ExpertDialogContext.Provider>
  );
}

const facts = [
  `${formatChfDash(prices.expert)}, reduziert ${formatChfDash(prices.expertReduced)} für ${REDUCED_FOR}.`,
  "Verrechnet wird erst, wenn eine Fachperson deine Anfrage annimmt.",
  "Gratis-Alternative: Mieterverband (für Mitglieder) oder eine Beratungsstelle in deinem Kanton.",
];

function ExpertForm({ topic, onCancel }: { topic: Topic; onCancel: () => void }) {
  const messageId = useId();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [message, setMessage] = useState("");
  const [reduced, setReduced] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    // The answer goes by e-mail, so without one the request is useless.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setEmailError("Bitte gib deine E-Mail-Adresse an, z. B. name@beispiel.ch.");
    setEmailError(undefined);
    setBusy(true);
    setFailed(false);
    try {
      await services.expertReview.request({ topic, email: email.trim(), message: message.trim() || undefined, reduced });
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  // Live region stays mounted across states so the success notice is announced when it replaces the form.
  return (
    <div aria-live="polite">
      {sent ? (
        <Notice tone="erfolg" title="Anfrage gesendet">
          Eine Fachperson schaut sie an und meldet sich per E-Mail. Erst wenn sie die Anfrage annimmt, wird der Preis
          verrechnet.
        </Notice>
      ) : (
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <p>Eine Mietrechts-Fachperson prüft deine Frage oder die KI-Einschätzung und antwortet dir mit kurzer Begründung.</p>
          <ul className="flex flex-col gap-3">
            {facts.map((f) => (
              <li key={f} className="flex gap-3">
                <CircleCheck size={20} className="mt-0.5 shrink-0 text-green-ink" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <Field label="E-Mail für die Antwort" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={emailError} />
          <div className="flex flex-col gap-2">
            <label htmlFor={messageId} className="text-sm/5 font-semibold text-ink">
              Worum geht es? <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id={messageId}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="t-body w-full resize-y rounded-input border border-edge bg-paper px-4 py-3 text-ink transition-colors duration-100 hover:border-ink focus:border-green-ink"
            />
          </div>
          <label className="flex min-h-11 items-start gap-3">
            <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--ink)]" />
            <span className="t-body-s text-ink-2">
              <span className="block font-semibold text-ink">Reduzierter Preis ({formatChfDash(prices.expertReduced)})</span>
              Für {REDUCED_FOR}. Ohne Nachweis, wir vertrauen dir.
            </span>
          </label>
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
