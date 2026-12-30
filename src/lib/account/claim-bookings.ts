import 'server-only';
import type { User } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';

type Who = Pick<User, 'id' | 'email' | 'email_confirmed_at' | 'confirmation_sent_at' | 'invited_at' | 'identities'>;

/** They opened a link we sent there, or Google says it is theirs. "Confirmed" alone is not enough: with "Confirm email"
 *  off in Supabase, every address counts as confirmed, also somebody else's. */
export function provedEmail(user: Who): boolean {
  if (!user.email || !user.email_confirmed_at) return false;
  const google = user.identities?.find((i) => i.provider === 'google')?.identity_data?.email;
  return Boolean(user.confirmation_sent_at || user.invited_at) || String(google ?? '').toLowerCase() === user.email.toLowerCase();
}

/** Visits booked as a guest join the account with the same email, once that person has proved the address is theirs. Never throws. */
export async function claimGuestBookings(user: Who): Promise<void> {
  const email = user.email?.toLowerCase();
  if (!email || !provedEmail(user)) return;
  try {
    const admin = createAdminClient();
    // The search is a rough one (_ % and * stand for other letters), so the exact address is compared here.
    const { data } = await admin.from('bookings').select('id, customer_email').is('user_id', null).ilike('customer_email', email);
    const ids = (data ?? []).filter((b) => b.customer_email?.toLowerCase() === email).map((b) => b.id);
    if (ids.length === 0) return;
    const { error } = await admin.from('bookings').update({ user_id: user.id }).in('id', ids).is('user_id', null);
    if (error) console.error('[account] guest bookings:', error.message);
  } catch (err) {
    console.error('[account] guest bookings:', err);
  }
}
