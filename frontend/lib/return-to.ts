/**
 * Where to send the user after signing in. Always a same-origin relative URL
 * (path + query + hash), so it can never be used as an open redirect.
 */

/** Short-lived cookie that backs up `?next=` across the OAuth round trip. */
export const RETURN_TO_COOKIE = "auth_return_to";
export const RETURN_TO_MAX_AGE = 60 * 10;

const FALLBACK = "/";
const BASE = "http://return-to.invalid";

export function safeReturnTo(value: string | null | undefined): string {
  if (!value) return FALLBACK;
  // Must be a path on this site: "/x" but not "//host", "/\host" or "https://…".
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return FALLBACK;
  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE) return FALLBACK;
    // Never bounce back into the auth routes themselves.
    if (url.pathname.startsWith("/auth/")) return FALLBACK;
    url.searchParams.delete("auth_error");
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return FALLBACK;
  }
}

/**
 * Where signing in from `returnTo` lands. Someone signing in on the home page is usually new and
 * wouldn't know where to start, so they go to the dashboard; from any other page, back to it.
 */
export function afterSignIn(returnTo: string): string {
  return new URL(returnTo, BASE).pathname === "/" ? "/app" : returnTo;
}

/** The page the user is on right now (browser only). */
export function currentUrl(): string {
  const { pathname, search, hash } = window.location;
  return safeReturnTo(`${pathname}${search}${hash}`);
}

/** `/auth/callback?next=…` on this origin, for OAuth `redirectTo` and magic-link `emailRedirectTo`. */
export function authCallbackUrl(returnTo: string): string {
  const url = new URL("/auth/callback", window.location.origin);
  url.searchParams.set("next", safeReturnTo(returnTo));
  return url.toString();
}

/** Remember `returnTo` in a cookie too, in case the provider drops our `?next=`. */
export function rememberReturnTo(returnTo: string): void {
  document.cookie = `${RETURN_TO_COOKIE}=${encodeURIComponent(safeReturnTo(returnTo))}; Path=/; Max-Age=${RETURN_TO_MAX_AGE}; SameSite=Lax`;
}
