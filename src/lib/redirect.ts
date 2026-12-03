/** Where to go after signing in: only paths on this site; anything else (other hosts, `//`, `/\`, schemes) → /konto. */
export function safeRedirect(target: string | null | undefined, fallback = "/konto"): string {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return fallback;
  return target;
}
