'use server';
import { createClient } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth/redirect';
import { env } from '@/lib/env';
import { authErrorMessage } from '@/lib/auth/messages';
import { checkPassword } from '@/lib/auth/password';
import { slLankaPhone } from '@/lib/validators';
import { getSiteSettings } from '@/lib/settings/get';
import { customerAccessOpen } from '@/lib/settings/schema';

export type SignUpState = { error: string } | { ok: true; email: string } | undefined;

export async function signUpWithPassword(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const fullName = String(formData.get('full_name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const phone = slLankaPhone.safeParse(String(formData.get('phone') ?? ''));
  const next = safeNext(String(formData.get('next') ?? ''));

  if (!customerAccessOpen(await getSiteSettings())) return { error: 'New sign-ups are paused right now. Please call us to book.' };
  if (fullName.length < 2) return { error: 'Please enter your full name.' };
  if (fullName.length > 80) return { error: 'That name is too long' };
  if (!phone.success) return { error: 'Enter a valid Sri Lankan mobile number' };
  if (!checkPassword(password).passed) return { error: 'Password does not meet the requirements.' };
  if (formData.get('agree') !== 'on') return { error: 'Please agree to the Terms of Service and Privacy Policy.' };

  const sb = await createClient();
  const emailRedirectTo = `${env.siteUrl}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ''}`;
  const { error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone: phone.data, terms_accepted_at: new Date().toISOString() }, emailRedirectTo },
  });
  if (error) return { error: authErrorMessage(error) };
  return { ok: true, email };
}
