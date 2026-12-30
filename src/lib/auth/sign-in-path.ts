// Signing in, signing up and "forgot password" have no pages of their own: they
// open as a pop-up over the site (components/auth/auth-popup.tsx). This is the
// address that opens it, for redirects, email links and "open in a new tab".
export type AccountForm = 'login' | 'signup' | 'forgot';
const FORMS: string[] = ['login', 'signup', 'forgot'];

/** What the address asks for, or null. */
export const askedForm = (v: string | null | undefined): AccountForm | null => (v && FORMS.includes(v) ? (v as AccountForm) : null);

/** `next`: where to go once signed in; for the booking the pop-up opens over the booking itself. */
export function signInPath({ form = 'login', next, error }: { form?: AccountForm; next?: string | null; error?: 'oauth' | 'paused' | 'expired' | 'email-half' | 'email-failed' } = {}): string {
  const booking = next === '/book';
  const q = new URLSearchParams({ account: form });
  if (next && !booking) q.set('next', next);
  if (error) q.set('error', error);
  return `${booking ? '/book' : '/'}?${q}`;
}
