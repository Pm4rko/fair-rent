"use client";

import { useMotionValueEvent, useSpring, type MotionValue } from "motion/react";
import { createContext, useCallback, useContext, useRef, type PointerEvent, type ReactNode } from "react";
import { magneticOffset } from "./magnetic-offset";
import { spring } from "./springs";
import { useFinePointer } from "./useFinePointer";

type Magnet = { x: MotionValue<number>; y: MotionValue<number> };
const MagnetContext = createContext<Magnet | null>(null);

/** Writes a spring pair to the element's CSS `translate` (independent of `scale`, so the press feedback still composes). */
function useTranslate(x: MotionValue<number>, y: MotionValue<number>, factor = 1) {
  const el = useRef<HTMLElement | null>(null);
  const write = () => {
    if (el.current) el.current.style.translate = `${x.get() * factor}px ${y.get() * factor}px`;
  };
  useMotionValueEvent(x, "change", write);
  useMotionValueEvent(y, "change", write);
  return useCallback((node: HTMLElement | null) => {
    el.current = node;
  }, []);
}

/**
 * Pointer-following offset for one element (at most `max` px, 4 by default: a lean, not a pull). Spread `props` on the element and pass `ref`.
 * Off (`data-magnet="off"`, no handlers) on touch, without hover, or under reduced motion.
 */
export function useMagnetic(max = 4) {
  const enabled = useFinePointer();
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const ref = useTranslate(x, y);
  if (!enabled) return { magnet: null, ref: undefined, props: { "data-magnet": "off" } as const };
  return {
    magnet: { x, y },
    ref,
    props: {
      "data-magnet": "on",
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const o = magneticOffset({ x: e.clientX, y: e.clientY }, e.currentTarget.getBoundingClientRect(), max);
        x.set(o.x);
        y.set(o.y);
      },
      onPointerLeave() {
        x.set(0);
        y.set(0);
      },
    } as const,
  };
}

export function MagnetProvider({ magnet, children }: { magnet: Magnet | null; children: ReactNode }) {
  return <MagnetContext.Provider value={magnet}>{children}</MagnetContext.Provider>;
}

/** Label inside a magnetic element: travels a further half of the offset (1.5× in total), which reads as depth. */
export function MagneticLabel({ children }: { children: ReactNode }) {
  const magnet = useContext(MagnetContext);
  if (!magnet) return <>{children}</>;
  return <LabelInner magnet={magnet}>{children}</LabelInner>;
}

function LabelInner({ magnet, children }: { magnet: Magnet; children: ReactNode }) {
  const ref = useTranslate(magnet.x, magnet.y, 0.5);
  return (
    <span ref={ref} className="inline-flex items-center gap-2.5">
      {children}
    </span>
  );
}

/** Wraps any content in a magnetic inline box. */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const { magnet, ref, props } = useMagnetic();
  return (
    <span data-magnetic ref={ref} className={className ?? "inline-flex"} {...props}>
      <MagnetProvider magnet={magnet}>{children}</MagnetProvider>
    </span>
  );
}
