// Server (RSC / Server Action) Supabase client, wired to the request cookies.
// Anon key + RLS. Cookie writes are no-ops in RSC (the proxy refreshes sessions).
import { createServerClient } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';
import type { Database } from './types';
import { env } from '@/lib/env';
import { cleanAgent } from '@/lib/account/device-name';

export async function createClient() {
  const cookieStore = await cookies();
  // Supabase notes which browser signed in ("Devices" in the account window); without this it would note this server.
  const agent = cleanAgent((await headers()).get('user-agent'));
  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    ...(agent && { global: { headers: { 'User-Agent': agent } } }),
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch { /* called from a Server Component; middleware refreshes the session */ }
      },
    },
  });
}
