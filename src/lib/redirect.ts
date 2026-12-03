const BASE = "http://fairrent.invalid";

/**
 * Where to go after signing in: only paths on this site, anything else → fallback. The target is resolved the way a
 * browser would (it drops tabs and newlines and reads `\` as `/`), and only a same-origin result is kept.
 */
export function safeRedirect(target: string | null | undefined, fallback = "/konto"): string {
  if (!target || !target.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(target)) return fallback;
  try {
    const u = new URL(target, BASE);
    return u.origin === BASE ? u.pathname + u.search + u.hash : fallback;
  } catch {
    return fallback;
  }
}
