// Shared by the server layouts (admin and owner), so it can't live in the
// client-only nav files.

/** Put a count on one link (e.g. reviews waiting for approval); 0 shows nothing. */
export function withBadge<T extends { href: string; badge?: number }>(items: T[], href: string, badge: number): T[] {
  return items.map((i) => (i.href === href && badge > 0 ? { ...i, badge } : i));
}
