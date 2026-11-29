import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { cn, press } from "./cn";

type Props = ComponentProps<"button"> & { selected: boolean };

export function Chip({ selected, className, children, ...rest }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "t-button inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border px-4",
        selected ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper text-ink hover:border-ink",
        press,
        className,
      )}
      {...rest}
    >
      {selected && <Check size={16} strokeWidth={2.5} aria-hidden />}
      {children}
    </button>
  );
}
