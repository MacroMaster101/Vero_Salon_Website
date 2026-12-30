/** How long after opening an emailed link a new password may be set with it. */
const LINK_MS = 60 * 60 * 1000;
/** What Supabase notes for a session that began with an emailed link (not a password, not Google). */
const LINKS = ['otp', 'recovery', 'invite', 'magiclink', 'email/signup'];

/** `amr`: how the session was signed in, and when (seconds). */
export function cameFromEmailLink(amr: unknown, nowMs: number): boolean {
  return Array.isArray(amr) && amr.some((a) => !!a && typeof a === 'object' && LINKS.includes(a.method) && nowMs - Number(a.timestamp) * 1000 < LINK_MS);
}
