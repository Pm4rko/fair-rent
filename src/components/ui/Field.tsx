import { useId, type ComponentProps } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "./cn";
import { EmptyDate } from "./EmptyDate";

type Props = ComponentProps<"input"> & { label: string; hint?: string; error?: string; ok?: boolean };

export function Field({ label, hint, error, ok, id, className, ...rest }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
  const showOk = ok && !error;
  const emptyDate = rest.type === "date" && !rest.value;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={inputId} className="text-sm/5 font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          data-empty={emptyDate ? "" : undefined}
          className={cn(
            "peer t-body h-[52px] w-full rounded-input border bg-paper px-4 text-ink placeholder:text-muted",
            "transition-[border-color,box-shadow] duration-150 hover:border-ink focus:border-green-ink",
            error ? "border-bad" : "border-edge",
            showOk && "pr-12",
          )}
          {...rest}
        />
        {emptyDate && <EmptyDate className="t-body top-1/2 left-4 -translate-y-1/2" />}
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

type SelectProps = ComponentProps<"select"> & { label: string; error?: string };

/** Native select styled like Field: label above, error below and linked, keyboard and screen readers as the platform does it. */
export function SelectField({ label, error, id, className, children, ...rest }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const errorId = error ? `${selectId}-error` : undefined;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={selectId} className="text-sm/5 font-semibold text-ink">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={cn(
          "t-body h-[52px] w-full appearance-none rounded-input border bg-paper bg-no-repeat px-4 pr-10 text-ink",
          "bg-[length:16px] bg-[position:right_14px_center] bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230c2e28' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
          "transition-[border-color,box-shadow] duration-150 hover:border-ink focus:border-green-ink",
          error ? "border-bad" : "border-edge",
        )}
        {...rest}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="t-body-s flex items-start gap-1.5 text-bad">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
