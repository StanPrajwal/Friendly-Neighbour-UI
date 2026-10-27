/**
 * Where to go after signing in: the `?next=` path a page sent us with (e.g. a tournament's
 * registration page), else the profile. Only same-site paths, so a crafted link can't send
 * people to another site after they log in.
 */
export function nextPath(search: string, fallback = "/profile"): string {
  const next = new URLSearchParams(search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}

/** "/login?next=/tournaments/abc" for a page that needs the visitor signed in first. */
export function withNext(path: "/login" | "/register", next: string): string {
  return `${path}?next=${encodeURIComponent(next)}`;
}
