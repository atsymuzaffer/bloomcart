/** Giriş sonrası yalnızca site içi bir adrese dönülür. */
export function safeCallbackUrl(value: string | null | undefined, fallback = "/"): string {
  if (!value) return fallback;
  try {
    const base = "http://site.local";
    const url = new URL(value, base);
    return url.origin === base && value.startsWith("/") ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
