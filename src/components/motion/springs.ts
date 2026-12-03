/** House springs (Apple: critically damped, no overshoot unless a flick preceded it). */
export const spring = { type: "spring", bounce: 0, duration: 0.35 } as const;
export const springSoft = { type: "spring", bounce: 0, duration: 0.5 } as const;
export const fade = { duration: 0.2, ease: "easeOut" } as const;
