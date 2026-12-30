// Returns the path only if it is a safe same-origin relative path, else null.
export function safeNext(next: string | undefined | null): string | null {
  if (!next) return null;
  if (!next.startsWith('/') || next.startsWith('//')) return null;
  // Backslash: the URL parser reads "/\host" as "//host" for http(s).
  if (/[\x00-\x1f\\]/.test(next) || next.includes(':')) return null;
  try {
    const url = new URL(next, 'http://x.invalid');
    // "/.//host" starts with one slash, but tidies up to "//host", which is another site.
    if (url.origin !== 'http://x.invalid' || url.pathname.startsWith('//')) return null;
  } catch {
    return null;
  }
  return next;
}
