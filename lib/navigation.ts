/**
 * Where to go after signing in. Only paths on this site are accepted, so a crafted link
 * cannot send someone to another website.
 */
export function safeReturnPath(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  const origin = "https://filmlist.invalid";
  let url: URL;
  try {
    url = new URL(value, origin);
  } catch {
    return "/";
  }
  if (url.origin !== origin || /^\/sign-(in|up)\b/.test(url.pathname)) return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}

export function signInHref(returnTo: string): string {
  return `/sign-in?${new URLSearchParams({ next: returnTo })}`;
}
