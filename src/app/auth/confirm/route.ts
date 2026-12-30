import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth/redirect';
import { signInPath } from '@/lib/auth/sign-in-path';
import { getSessionProfile, getUser } from '@/lib/supabase/auth';
import { getSiteSettings } from '@/lib/settings/get';
import { customerAccessOpen, isTeam } from '@/lib/settings/schema';

// Email-link landing that works across browsers/devices: the Supabase email
// templates link here with a token_hash, and we verify it server-side (no
// PKCE verifier cookie needed, unlike /auth/callback's code exchange). Used
// by the staff invite and password recovery templates.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  const next = safeNext(url.searchParams.get('next')) ?? '/reset-password';

  if (tokenHash && type) {
    const sb = await createClient();
    const { data, error } = await sb.auth.verifyOtp({ type, token_hash: tokenHash });
    // Changing the email (account window). Both the old and the new address may have to agree: the first link signs nobody in.
    if (type === 'email_change' && (error || !data.session)) {
      const how = error ? 'email-failed' : 'email-half';
      // The account window says how it went; on a device where they are not signed in, the sign-in pop-up does.
      return NextResponse.redirect(new URL((await getUser()) ? `/?me=${how}` : signInPath({ error: how }), url.origin));
    }
    if (!error) {
      // Web settings: customer sign-in off (or maintenance) — same gate as /auth/callback.
      const profile = await getSessionProfile();
      if (profile && !isTeam(profile.role) && !customerAccessOpen(await getSiteSettings())) {
        await sb.auth.signOut({ scope: 'local' });
        return NextResponse.redirect(new URL(signInPath({ error: 'paused' }), url.origin));
      }
      return NextResponse.redirect(new URL(type === 'email_change' ? '/?me=email' : next, url.origin));
    }
  }
  return NextResponse.redirect(new URL(signInPath({ form: 'forgot', error: 'expired' }), url.origin));
}
