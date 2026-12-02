import { useId, type ComponentProps } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "./cn";

type Props = ComponentProps<"input"> & { label: string; hint?: string; error?: string; ok?: boolean };

export function Field({ label, hint, error, ok, id, className, ...rest }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
  const showOk = ok && !error;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={inputId} className="text-sm/5 font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "t-body h-[52px] w-full rounded-input border bg-paper px-4 text-ink placeholder:text-muted",
            "transition-[border-color,box-shadow] duration-150 hover:border-forest focus:border-green focus:ring-4 focus:ring-green/15 focus:outline-none",
            error ? "border-bad" : "border-line-strong",
            showOk && "pr-12",
          )}
          {...rest}
        />
        {showOk && (
          <CheckCircle2
            size={20}
            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ok"
            aria-hidden
          />
        )}
      </div>
      {error && (
        <p id={errorId} className="t-body-s flex items-start gap-1.5 text-bad">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="t-body-s text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
