import type { User } from '@supabase/supabase-js';

/** How someone gets into their account: what the "Settings" part of the account window shows. */
export type SignInMethods = {
  password: boolean;
  /** the Google address they connected, or null */
  google: string | null;
  /** Google may go only when their email and password still let them in */
  canDisconnect: boolean;
};

export function signInMethods(user: Pick<User, 'identities' | 'user_metadata'>): SignInMethods {
  const ids = user.identities ?? [];
  const google = ids.find((i) => i.provider === 'google');
  const email = ids.some((i) => i.provider === 'email');
  return {
    // Supabase adds no "email" identity when a Google account sets a password, so the reset flow leaves a flag.
    password: email || user.user_metadata?.has_password === true,
    google: google ? String(google.identity_data?.email ?? 'Google') : null,
    canDisconnect: !!google && email,
  };
}

/** Google brings people back to `…?me=google`; the callback turns that into how it went. */
export type GoogleResult = 'google' | 'google-taken' | 'google-failed';
/** …and the links in the emails about a new address (app/auth/confirm) bring them back the same way. */
export type CameBack = GoogleResult | 'email' | 'email-half' | 'email-failed' | 'password';
export const linkReturn = (path: string): string => {
  const url = new URL(path, 'http://x.invalid');
  url.searchParams.set('me', 'google');
  return `${url.pathname}${url.search}`;
};
/** `next` of a finished try to connect Google, or null when it was an ordinary sign-in. */
export function linkResult(next: string | null, error: string | null): string | null {
  if (!next) return null;
  const url = new URL(next, 'http://x.invalid');
  if (url.searchParams.get('me') !== 'google') return null;
  if (error !== null) url.searchParams.set('me', error === 'identity_already_exists' ? 'google-taken' : 'google-failed');
  return `${url.pathname}${url.search}`;
}
