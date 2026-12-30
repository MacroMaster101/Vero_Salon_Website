'use server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function signOut(): Promise<void> {
  const sb = await createClient();
  // only here: the account window signs out other devices
  await sb.auth.signOut({ scope: 'local' });
  // Shared by the public nav and the admin header — send everyone home, not to the admin login.
  redirect('/');
}
