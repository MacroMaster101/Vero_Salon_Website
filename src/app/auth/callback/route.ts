import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth/redirect';
import { signInPath } from '@/lib/auth/sign-in-path';
import { routeForSession } from '@/lib/auth/routing';
import { getSessionProfile } from '@/lib/supabase/auth';
import { getSiteSettings } from '@/lib/settings/get';
import { linkResult } from '@/lib/account/sign-in-methods';
import { customerAccessOpen, isTeam } from '@/lib/settings/schema';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = safeNext(url.searchParams.get('next'));
  // Back from connecting Google to an account that is already signed in (account window, "Settings").
  let link = linkResult(next, code ? null : url.searchParams.get('error_code') ?? 'unknown');
  if (code) {
    const sb = await createClient();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (error && link) link = linkResult(next, 'unknown');
    else if (error) return NextResponse.redirect(new URL(signInPath({ next, error: 'oauth' }), url.origin));
  }
  const profile = await getSessionProfile();
  // No session (no/expired code): never honour ?next= for an anonymous visitor.
  if (!profile) {
    return NextResponse.redirect(new URL(signInPath({ next }), url.origin));
  }
  // Web settings: customer sign-in off (or maintenance) — sign customers back out.
  if (!isTeam(profile.role) && !customerAccessOpen(await getSiteSettings())) {
    const sb = await createClient();
    await sb.auth.signOut({ scope: 'local' });
    return NextResponse.redirect(new URL(signInPath({ error: 'paused' }), url.origin));
  }
  const target = link ?? routeForSession(profile?.role ?? null, profile?.stylistId ?? null, false, next);
  return NextResponse.redirect(new URL(target, url.origin));
}
