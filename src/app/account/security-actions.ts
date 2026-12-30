'use server';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getUser } from '@/lib/supabase/auth';
import { authErrorMessage } from '@/lib/auth/messages';
import { checkPassword } from '@/lib/auth/password';
import { safeNext } from '@/lib/auth/redirect';
import { linkReturn, signInMethods, type SignInMethods } from '@/lib/account/sign-in-methods';
import { wrongPassword } from '@/lib/account/check-password';
import { syncReviewPicture } from '@/lib/account/review-picture';
import { deviceName, type DeviceName } from '@/lib/account/device-name';
import { getAvatarInfo } from '@/lib/avatar';
import { env } from '@/lib/env';
import { listMyBookings } from './booking-actions';

type Done = { ok: true } | { error: string };
const SIGNED_OUT = { error: 'Not signed in.' };

export async function getSignInMethods(): Promise<SignInMethods | null> {
  const user = await getUser();
  return user && signInMethods(user);
}

/** Change the password (the current one is asked for), or add a first one to a Google account. */
export async function changePassword(_prev: Done | undefined, formData: FormData): Promise<Done> {
  const user = await getUser();
  if (!user?.email) return SIGNED_OUT;
  const password = String(formData.get('password') ?? '');
  if (!checkPassword(password).passed) return { error: 'Password does not meet the requirements.' };
  if (password !== String(formData.get('confirm') ?? '')) return { error: 'Passwords do not match.' };

  if (signInMethods(user).password) {
    const wrong = await wrongPassword(user.email, formData.get('current'));
    if (wrong) return { error: wrong };
  }
  const sb = await createClient();
  const { error } = await sb.auth.updateUser({ password, data: { has_password: true } });
  if (error) return { error: authErrorMessage(error) };
  await sb.auth.signOut({ scope: 'others' }); // whoever knew the old one is out
  return { ok: true };
}

/** Ask to sign in with another address. Nothing changes until the link sent to it is opened. */
export async function changeEmail(_prev: Done | undefined, formData: FormData): Promise<Done> {
  const user = await getUser();
  if (!user?.email) return SIGNED_OUT;
  const email = z.string().trim().toLowerCase().email().max(200).safeParse(formData.get('email'));
  if (!email.success) return { error: 'That email does not look right. Check it and try again.' };
  if (email.data === user.email.toLowerCase()) return { error: 'That is already your email.' };
  if (!signInMethods(user).password) return { error: 'Add a password first, then change the email.' };
  const wrong = await wrongPassword(user.email, formData.get('current'));
  if (wrong) return { error: wrong };
  const sb = await createClient();
  const { error } = await sb.auth.updateUser({ email: email.data }, { emailRedirectTo: `${env.siteUrl}/` });
  return error ? { error: error.code === 'email_exists' ? 'Another account already uses that email.' : authErrorMessage(error) } : { ok: true };
}

export type Device = DeviceName & { id: string; lastUsed: string; current: boolean };
/** Where they are signed in, this browser first; null when the database cannot tell yet (before migration 0029). */
export async function listDevices(): Promise<Device[] | null> {
  if (!(await getUser())) return null;
  const sb = await createClient();
  const { data, error } = await sb.rpc('my_devices');
  if (error) { console.error('[account] devices:', error.message); return null; }
  const here = (await headers()).get('user-agent');
  return data.map((d) => ({ id: d.id, lastUsed: d.last_used_at, current: d.is_current, ...deviceName(d.is_current ? here : d.user_agent) }));
}

export async function signOutDevice(id: string): Promise<Done> {
  if (!(await getUser())) return SIGNED_OUT;
  if (!z.string().uuid().safeParse(id).success) return { error: 'Something went wrong. Please try again.' };
  const sb = await createClient();
  const { error } = await sb.rpc('sign_out_device', { device: id });
  return error ? { error: 'Something went wrong. Please try again.' } : { ok: true };
}

/** Everything the site keeps about whoever is signed in, for them to save. */
export async function downloadMyData(): Promise<{ data: object } | { error: string }> {
  const user = await getUser();
  if (!user) return SIGNED_OUT;
  const sb = await createClient();
  const [{ data: profile }, bookings, { data: reviews }] = await Promise.all([
    sb.from('profiles').select('full_name, email, phone, role, created_at').eq('id', user.id).single(),
    listMyBookings(),
    // the public may only read approved reviews, so their own come from the server
    createAdminClient().from('salon_reviews').select('name, rating, comment, location, created_at').eq('user_id', user.id),
  ]);
  if (!profile || !bookings.ok) return { error: 'Something went wrong. Please try again.' };
  const { password, google } = signInMethods(user);
  return { data: {
    account: { ...profile, email: user.email, signs_in_with: [password && 'password', google && `Google (${google})`].filter(Boolean), picture: getAvatarInfo(user.user_metadata, user.email).src },
    bookings: bookings.bookings.map((b) => ({ reference: b.reference, starts_at: b.starts_at, minutes: b.minutes, status: b.status, services: b.services, stylist: b.stylist })),
    reviews: reviews ?? [],
  } };
}

/** The Google page to go to. It brings them back to `path` with the account window open. */
export async function connectGoogle(path: string): Promise<{ url: string } | { error: string }> {
  if (!(await getUser())) return SIGNED_OUT;
  const next = linkReturn(safeNext(path) ?? '/');
  const sb = await createClient();
  const { data, error } = await sb.auth.linkIdentity({
    provider: 'google',
    options: { redirectTo: `${env.siteUrl}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data?.url) {
    if (error) console.error('[account] connect Google:', error.code, error.message);
    return { error: error?.code === 'manual_linking_disabled' ? 'Connecting Google is not switched on yet. Please call the salon.' : 'Google could not be connected. Please try again.' };
  }
  return { url: data.url };
}

export async function disconnectGoogle(): Promise<Done> {
  const user = await getUser();
  if (!user) return SIGNED_OUT;
  const google = user.identities?.find((i) => i.provider === 'google');
  if (!google) return { ok: true };
  if (!signInMethods(user).canDisconnect) return { error: 'Google is how you sign in, so it stays connected.' };
  const sb = await createClient();
  const { error } = await sb.auth.unlinkIdentity(google);
  if (error) {
    console.error('[account] disconnect Google:', error.code, error.message);
    return { error: 'Google could not be disconnected. Please try again.' };
  }
  // Their Google photo goes with it.
  const wasShown = getAvatarInfo(user.user_metadata, user.email).choice === 'email';
  await sb.auth.updateUser({ data: { picture: null, email_avatar_url: null, ...(wasShown ? { avatar_choice: 'dicebear', avatar_url: null } : {}) } });
  await syncReviewPicture(user.id);
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function signOutOtherDevices(): Promise<Done> {
  if (!(await getUser())) return SIGNED_OUT;
  const sb = await createClient();
  const { error } = await sb.auth.signOut({ scope: 'others' });
  return error ? { error: authErrorMessage(error) } : { ok: true };
}
