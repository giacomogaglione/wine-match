/**
 * Where to send someone after signing in. Only paths on this site are
 * accepted, so a crafted link cannot bounce a visitor to another domain.
 */
export function safeNext(next: unknown, fallback = "/account"): string {
  if (typeof next !== "string") return fallback
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return fallback
  }
  // Coming back to a sign-in page after signing in would be a loop.
  if (next.startsWith("/auth")) return fallback
  return next
}

/** Link to the sign-in page that returns to `path` afterwards. */
export function signInHref(path?: string | null): string {
  const next = safeNext(path, "")
  return next
    ? `/auth/sign-in?next=${encodeURIComponent(next)}`
    : "/auth/sign-in"
}
