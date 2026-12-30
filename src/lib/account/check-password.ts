import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { authErrorMessage } from '@/lib/auth/messages';
import { env } from '@/lib/env';

/** What to say when `password` is not theirs, or null when it is. Asked before anything that could lock someone out. */
export async function wrongPassword(email: string, password: FormDataEntryValue | null): Promise<string | null> {
  if (typeof password !== 'string' || !password) return 'Your current password is not right.';
  // A client of its own, so trying the password leaves their session alone.
  const check = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await check.auth.signInWithPassword({ email, password });
  if (error) return error.code === 'invalid_credentials' ? 'Your current password is not right.' : authErrorMessage(error);
  await check.auth.signOut({ scope: 'local' });
  return null;
}
