'use server';
import { createClient } from '@/lib/supabase/server';
import { getUser } from '@/lib/supabase/auth';
import { authErrorMessage } from '@/lib/auth/messages';
import { maySetPassword } from '@/lib/account/email-link-session';
import { checkPassword } from '@/lib/auth/password';

export type UpdatePasswordState = { ok: true } | { error: string } | undefined;

// Sets a new password for someone who just came from an emailed link (recovery,
// invite). Changing it while signed in is changePassword in account/security-actions.
export async function updatePassword(_prev: UpdatePasswordState, formData: FormData): Promise<UpdatePasswordState> {
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm') ?? '');
  if (!checkPassword(password).passed) return { error: 'Password does not meet the requirements.' };
  if (password !== confirm) return { error: 'Passwords do not match.' };

  const sb = await createClient();
  const user = await getUser();
  if (!user) return { error: 'Your session has expired — request a new reset link.' };

  if (!(await maySetPassword(user))) return { error: 'That link was opened too long ago. Ask for a new one, or change your password in your account.' };

  // Set the password AND stamp a flag in user_metadata. Supabase does not add
  // an "email" identity when a password is set on an OAuth (Google) account —
  // encrypted_password is hidden from the client — so this flag is the only
  // client-readable signal that a password now exists.
  const { error } = await sb.auth.updateUser({ password, data: { has_password: true } });
  if (error) return { error: authErrorMessage(error) };
  return { ok: true };
}
