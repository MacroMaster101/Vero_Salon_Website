// Refreshes the Supabase auth session on every request (called from proxy.ts).
// It does NOT gate routes — page/layout/action guards (requireRole) do that.
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';
import { cleanAgent } from '@/lib/account/device-name';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const agent = cleanAgent(request.headers.get('user-agent')); // keeps the device's name when its session is renewed
  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    ...(agent && { global: { headers: { 'User-Agent': agent } } }),
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}
