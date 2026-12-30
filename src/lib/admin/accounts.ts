import 'server-only';
import { cache } from 'react';
import type { Person } from '@/app/admin/(protected)/people/people-list';
import { getPeopleAvatarMap } from '@/lib/people-avatars';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

/**
 * The accounts someone may handle: all of them for a web dev; for the owner the
 * team and the customers the web dev handed over. The database decides the same
 * (migration 0031); the filter here also covers a web dev looking at the owner's page.
 */
export async function getAccounts(forOwner: boolean) {
  const sb = await createClient();
  const [{ data: profiles, error }, { data: stylists, error: stylistError }, avatars] = await Promise.all([
    sb.from('profiles').select('*').order('created_at', { ascending: true }), // '*': owner_access may not be there yet
    sb.from('stylists').select('id, name').order('sort_order'),
    getPeopleAvatarMap(),
  ]);
  const people: Person[] = (profiles ?? [])
    .filter((p) => !forOwner || p.role === 'staff' || p.role === 'receptionist' || (p.role === 'user' && p.owner_access === 'given'))
    .map(({ id, full_name, email, role, stylist_id, owner_access }) => ({ id, full_name, email, role, stylist_id, owner_access: owner_access ?? null, avatar_src: avatars[id] }));
  return { people, stylists: stylists ?? [], error, stylistError };
}

/** Accounts the owner asked for, for the count in the web dev's menu. */
export const countAccountRequests = cache(async () => {
  const sb = await createClient();
  const { count } = await sb.from('profiles').select('id', { count: 'exact', head: true }).eq('owner_access', 'asked').eq('role', 'user');
  return count ?? 0;
});

/** Whose login each stylist card belongs to: card id → email ('' when that account is not the owner's to see). For pages behind requireRole. */
export async function getCardLogins(forOwner: boolean): Promise<Record<string, string>> {
  const { data } = await createAdminClient().from('profiles').select('stylist_id, email, role').not('stylist_id', 'is', null).neq('role', 'user');
  return Object.fromEntries((data ?? []).map((p) => [p.stylist_id!, forOwner && p.role === 'webdev' ? '' : p.email ?? '']));
}
