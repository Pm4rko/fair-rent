export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** Shared press feedback: responds on pointer-down, no transform under reduced motion. */
export const press = "transition-transform duration-100 ease-out motion-safe:active:scale-[0.98]";

/** Linked cards and rows: lift 2 px and deepen the shadow on hover (no movement under reduced motion). */
export const lift = "transition-[translate,box-shadow,border-color] duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:shadow-float";
