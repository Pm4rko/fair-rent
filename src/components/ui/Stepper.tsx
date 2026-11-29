type Props = { step: number; total: number; label: string };

export function Stepper({ step, total, label }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {/* visible text repeats what the progressbar announces, so it is hidden from screen readers */}
      <p className="t-label-mono text-ink-2" aria-hidden>
        Schritt {step} von {total} · {label}
      </p>
      <div
        role="progressbar"
        aria-label={`Schritt ${step} von ${total}`}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={`Schritt ${step} von ${total}: ${label}`}
        className="h-1.5 overflow-hidden rounded-full bg-line/60"
      >
        <div className="h-full rounded-full bg-ink" style={{ width: `${(step / total) * 100}%` }} />
      </div>
    </div>
  );
}
