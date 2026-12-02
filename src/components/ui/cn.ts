export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** Shared press feedback: responds on pointer-down, no transform under reduced motion. */
export const press = "motion-safe:active:scale-[0.98]";
/** `press` with its own scale transition, for elements that have no other transition list. */
export const pressAlone = "transition-[scale] duration-100 ease-out motion-safe:active:scale-[0.98]";

/** Linked cards and rows: lift 2 px and deepen the shadow on hover (no movement under reduced motion). */
export const lift = "transition-[translate,box-shadow,border-color,scale] duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:shadow-float";
