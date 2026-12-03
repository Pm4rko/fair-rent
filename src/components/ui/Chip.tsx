"use client";

import { Check } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { usePrefersReducedMotion } from "@/components/motion/useFinePointer";
import type { ComponentProps } from "react";
import { cn, press } from "./cn";

type Props = ComponentProps<"button"> & { selected: boolean };

export function Chip({ selected, className, children, ...rest }: Props) {
  // The tick grows in width, which MotionConfig would not skip: make it instant under reduced motion.
  const instant = usePrefersReducedMotion();
  return (
    <button
      {...rest}
      type="button"
      aria-pressed={selected}
      className={cn(
        "t-button inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border px-4",
                selected ? "border-forest bg-green-soft text-forest" : "border-edge bg-paper text-ink hover:border-forest hover:bg-green-soft/40",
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
            transition={instant ? { duration: 0 } : undefined}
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
