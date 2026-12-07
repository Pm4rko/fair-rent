import { Children, Fragment, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";
import { EmptyDate } from "./EmptyDate";

/**
 * Airbnb-style field: the label sits inside the rounded box above the value, and the box gets a 2 px ink outline while
 * focused. Put several in an `InsetGroup` to join them into one box (like check-in | check-out).
 */
export function InsetField({ id, label, suffix, error, className, ...rest }: ComponentProps<"input"> & { id: string; label: string; suffix?: ReactNode; error?: boolean }) {
  const emptyDate = rest.type === "date" && !rest.value;
  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-1 items-end rounded-input bg-paper transition-[outline-color] duration-150",
        "outline-2 -outline-offset-2 outline-transparent focus-within:outline-ink",
        error && "bg-bad-soft/60 outline-bad focus-within:outline-bad",
        className,
      )}
    >
      <label htmlFor={id} className="absolute top-2.5 left-4 text-[12px]/4 font-bold text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        data-empty={emptyDate ? "" : undefined}
        className="peer h-[60px] w-full min-w-0 bg-transparent px-4 pt-6 pb-2 text-[17px]/6 text-ink outline-none placeholder:text-muted"
        {...rest}
      />
      {emptyDate && <EmptyDate className="bottom-2 left-4 text-[17px]/6" />}
      {suffix && <span className="pointer-events-none pr-4 pb-2.5 text-[15px]/5 font-medium text-ink-2">{suffix}</span>}
    </div>
  );
}

/** One rounded box around several InsetFields, divided by straight lines: side by side, or (`stack`) one per row on
 *  phones and side by side from sm up. */
export function InsetGroup({ children, stack, className }: { children: ReactNode; stack?: boolean; className?: string }) {
  const items = Children.toArray(children);
  return (
    <div className={cn("flex rounded-input border border-edge bg-paper", stack && "flex-col sm:flex-row", className)}>
      {items.map((child, i) => (
        <Fragment key={i}>
          {i > 0 && <span className={cn("shrink-0 bg-edge", stack ? "h-px sm:h-auto sm:w-px" : "w-px")} aria-hidden />}
          {child}
        </Fragment>
      ))}
    </div>
  );
}
