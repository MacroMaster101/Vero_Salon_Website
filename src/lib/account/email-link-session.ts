import 'server-only';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { signInMethods } from './sign-in-methods';
import { cameFromEmailLink } from './email-link';

/** May this session set a password without the current one? Only right after an emailed link, or when there is no password yet. */
export async function maySetPassword(user: User): Promise<boolean> {
  if (!signInMethods(user).password) return true;
  const sb = await createClient();
  const { data } = await sb.auth.getClaims();
  return cameFromEmailLink(data?.claims.amr, Date.now());
}
