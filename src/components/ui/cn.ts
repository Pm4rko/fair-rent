export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** Shared press feedback: responds on pointer-down, no transform under reduced motion. */
export const press = "transition-transform duration-100 ease-out motion-safe:active:scale-[0.98]";
