"use client";

import { Check } from "lucide-react";
import { m } from "motion/react";
import { Fragment } from "react";
import { cn } from "./cn";

type Props = { steps: readonly string[]; current: number };

/** Named steps of a flow (1-based `current`). Done steps carry a tick; the line to the current step fills in on arrival. */
export function Stepper({ steps, current }: Props) {
  const total = steps.length;
  return (
    <div
      role="progressbar"
      aria-label={`Schritt ${current} von ${total}`}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-valuetext={`Schritt ${current} von ${total}: ${steps[current - 1]}`}
    >
      {/* Visible labels repeat what the progressbar announces. */}
      <ol className="flex items-center gap-2" aria-hidden>
        {steps.map((label, i) => {
          const n = i + 1;
          const state = n < current ? "done" : n === current ? "current" : "upcoming";
          return (
            <Fragment key={label}>
              {i > 0 && (
                <li className="relative h-0.5 min-w-5 flex-1 overflow-hidden lg:w-10 lg:flex-none rounded-full bg-line-strong/70">
                  {n <= current && (
                    <m.span
                      className="absolute inset-0 origin-left rounded-full bg-forest"
                      initial={{ scaleX: n === current ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{ type: "spring", bounce: 0, duration: 0.6, delay: 0.15 }}
                    />
                  )}
                </li>
              )}
              <li data-state={state} className="flex shrink-0 items-center gap-2">
                <span
                  className={cn(
                    "grid size-6 place-items-center rounded-full text-[12px] font-semibold",
                    state === "done" && "bg-forest text-paper",
                    state === "current" && "bg-paper text-forest ring-2 ring-green-ink",
                    state === "upcoming" && "bg-paper text-muted ring-1 ring-line-strong",
                  )}
                >
                  {state === "done" ? <Check size={14} strokeWidth={3} /> : <span className="t-num">{n}</span>}
                </span>
                <span
                  className={cn(
                    "text-sm/5",
                    state === "current" ? "font-semibold text-ink" : "text-ink-2 max-lg:hidden",
                  )}
                >
                  {label}
                </span>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
