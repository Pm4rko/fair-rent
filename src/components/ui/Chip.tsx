"use client";

import { Check } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import type { ComponentProps } from "react";
import { cn, press } from "./cn";

type Props = ComponentProps<"button"> & { selected: boolean };

export function Chip({ selected, className, children, ...rest }: Props) {
  return (
    <button
      {...rest}
      type="button"
      aria-pressed={selected}
      className={cn(
        "t-button inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border px-4",
        "transition-[background-color,border-color,color] duration-150",
        selected ? "border-forest bg-green-soft text-forest" : "border-line-strong bg-paper text-ink hover:border-forest",
        press,
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {selected && (
          <m.span
            key="check"
            className="inline-flex"
            initial={{ scale: 0.5, opacity: 0, width: 0 }}
            animate={{ scale: 1, opacity: 1, width: 16 }}
            exit={{ scale: 0.5, opacity: 0, width: 0 }}
            aria-hidden
          >
            <Check size={16} strokeWidth={2.5} />
          </m.span>
        )}
      </AnimatePresence>
      {children}
    </button>
  );
}
